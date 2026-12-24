window.drawTerm=(c,s,imgs)=>{
 const T=window.Term,{t,p,r,idx}=s,N="#071326",W="#fff8d8",Y="#ffd467",M="#66ffd5",R="#ff526d",night=r.semester>=8;
 const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 const dot=(x,y,rad,col,border=0)=>{c.beginPath();c.arc(x,y,rad,0,Math.PI*2);if(border){c.strokeStyle=col;c.lineWidth=border;c.stroke()}else{c.fillStyle=col;c.fill()}};
 const text=(v,x,y,n=17,col=W,w=750)=>{c.fillStyle=col;c.font="900 "+n+"px system-ui";c.textAlign="center";c.fillText(v,x,y,w)};
 const line=(x,y,u,v,col,size=2)=>{c.strokeStyle=col;c.lineWidth=size;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()};
 function portrait(im,x,y,rad,col){
  dot(x,y,rad+3,col);c.save();dot(x,y,rad,N);c.clip();const pic=imgs[im];
  if(pic?.naturalWidth){
   if(im==="art")c.drawImage(pic,pic.width*.1,0,pic.width*.53,pic.width*.53,x-rad,y-rad,2*rad,2*rad);
   else c.drawImage(pic,x-rad,y-rad,2*rad,2*rad)
  }c.restore()
 }
 const cx=T.clamp(p.x-400,0,s.width-800),cy=T.clamp(p.y-250,0,s.height-500);
 s.camera={x:cx,y:cy};c.save();c.translate(-cx,-cy);
 const accent=night?"#b23455":idx===0?"#497665":idx===1?"#297659":idx===5?"#304393":idx===6?"#7756ad":s.ids[0]===2&&s.fireForm?"#f65e29":T.colors[s.ids[0]];
 const g=c.createLinearGradient(0,0,0,s.height);g.addColorStop(0,N);g.addColorStop(1,accent+"80");box(0,0,s.width,s.height,N);box(0,0,s.width,s.height,g);
 for(let i=0;i<38;i++){box(i*40,0,1,s.height,"#ccf6ee12");box(0,i*40,s.width,1,"#ccf6ee12")}
 if(idx===0){c.save();c.scale(s.width/800,s.height/500)}
 if(idx===0&&r.bird===19){
  const sky=c.createLinearGradient(0,40,0,500)
  sky.addColorStop(0,"#573f60");sky.addColorStop(.4,"#ec8847");sky.addColorStop(1,"#5a3328")
  box(0,0,800,500,sky);dot(574,153,67,"#ffd588")
  for(let i=0;i<32;i++)dot(i*27,246+15*Math.sin(i*.65),45,"#623634")
  box(0,238,800,262,"#a45931")
  for(const x of [70,680,734]){
   line(x,258,x+8,137,"#38212c",10)
   for(let j=-2;j<=2;j++){
    line(x+6,194,x+j*30,140+5*j*j,"#38212c",5)
    for(let i=-1;i<=1;i++)dot(x+j*30+i*15,133+6*j*j,19,"#38212c")
   }
  }
  for(const [x,y,z] of [[219,260,.8],[415,244,.68],[534,274,1],[98,373,1.4],[698,403,1.6]]){
   c.save();c.translate(x,y);c.scale(z,z)
   box(-42,-53,84,53,"#db8846");box(-10,-31,20,31,"#351e26")
   for(let j=-53;j<=53;j+=2)line(0,-96,j,-50+4*Math.cos(j),j%4===1?"#754328":"#48262a",3)
   for(const d of [-1,1])for(let i=0;i<4;i++)line(d*(14+7*i),-34,d*(21+7*i),-26,"#ffdf95")
   c.restore()
  }
  box(0,0,800,500,"#23122a55")
 }else if(idx===0){
  box(200,40,400,86,"#956343");box(206,46,388,74,"#0e382f");text("∫ f(x) dx     •     U = R I     •     ∑ ECTS",400,95,24,"#a3d8c6");
  for(let i=0;i<6;i++)for(let j=0;j<3;j++){const x=50+i*124,y=172+95*j;box(x,y,88,39,"#845d475e");box(x+6,y+6,76,3,"#bb90677d");box(x+32,y+39,27,19,"#07152377")}
 }else if(idx===1){
  for(let i=0;i<5;i++)for(let j=0;j<4;j++){
   const x=95+i*282,y=110+j*209;box(x-30,y-30,173,118,"#265044");box(x-23,y-21,150,84,night?"#62213d":"#466962");text(["PB","WE","OZE","LAB","AULA"][i],x+50,y+25,20,"#cdd5bc99")
  }
 }else if(idx===5||idx===6){
  for(let i=0;i<100;i++)dot(i*197%800,(i*51+74*t)%500,i%3+1,"#fffeee88");
  if(idx===5){box(0,44,800,412,["#5683db45","#116b9145","#df5f3440","#c364e738","#17111766"][Math.min(4,Math.floor(t/12))]);dot(400,792+t*5,485,"#387bbd");text(Math.round(t/60*100000)+" m",400,123,42,"#cccaff80")}
  else{c.save();c.translate(400,135);c.rotate(t*.14);for(let i=0;i<30;i++){c.rotate(Math.PI/15);box(-8,0,16,600,"#ffeaaa16")}c.restore()}
 }else{
  c.save();c.globalAlpha=.3;
  switch(s.ids[0]){
   case 0: for(let x=45;x<850;x+=162){box(x-6,183,12,270,N);c.save();c.translate(x,183);c.rotate(t*2);for(let i=0;i<3;i++){c.rotate(2.094);box(-6,0,12,118,W)}c.restore()}break;
   case 1:for(let i=0;i<12;i++)text(["F = ma","U = IR","g = 0","∮ E · dA"][i%4],90+(i*159)%660,108+(i*128)%310,26,"#d69dfd");break;
   case 2:for(let i=0;i<48;i++){if(i<9)box(i*100,0,23,500,N);dot(i*65%800,500-(i*129+t*62)%500,4+i%6,s.fireForm?Y:M)}break;
   case 3:for(let i=0;i<5;i++)dot(400,250,i*80+50,R,2);line(400,250,400+450*Math.cos(t),250+450*Math.sin(t),R,7);break;
   case 4:for(let i=0;i<8;i++)text(["HOMEWORK","SPEAKING","PAST PERFECT","B2"][i%4],150+480*(i%2),85+i*46,24,"#ff8098");break
  }c.restore()
 }
 if(idx===0)c.restore()
 const A=window.FlightArt;A.season(c,s)
 c.save();c.translate(cx,cy)
 if(r.apple){
  box(0,0,800,500,"#080d1ef2")
  c.translate(400,248);c.globalAlpha=.29;c.fillStyle="#dbe4ff"
  c.beginPath();c.moveTo(0,-89)
  c.bezierCurveTo(-110,-154,-175,-6,-83,111)
  c.bezierCurveTo(-45,164,-27,116,2,122)
  c.bezierCurveTo(55,146,78,152,119,63)
  c.bezierCurveTo(62,34,61,-30,107,-58)
  c.bezierCurveTo(74,-125,32,-104,0,-89);c.fill()
  c.beginPath();c.moveTo(-2,-104);c.bezierCurveTo(1,-144,24,-164,59,-171)
  c.bezierCurveTo(60,-136,34,-102,-2,-104);c.fill()
 }else if(idx===5){
  const y=514+1.6*t
  dot(400,y+300,446,"#1b7bb277");dot(400,y+300,445,"#82eaff99",5)
  for(let i=0;i<34;i++)line(i*113%800,(i*75+t*110)%500,i*113%800,(i*75+t*110)%500+20,"#89ddff44")
 }else if(idx===1){
  for(let i=-1;i<10;i++)box((i*104+t*38)%960,424,56,4,"#ffe7a34d")
  for(let i=0;i<6;i++)text("♣",65+137*i,385,55,"#66996a77")
 }else if(idx===0&&r.bird!==19){
  for(let i=0;i<36;i++)dot(i*67%800,82+(i*91+9*t)%364,1.8,"#fff4c34d")
 }else if(idx===6){
  for(let i=0;i<5;i++)dot(400,167,90+((t*42+i*56)%280),"#ffc96c38",3)
 }else if(s.ids.length){
  const col=T.colors[s.ids[0]]
  for(let j=0;j<14;j++){
   const x=j*61,y=399+22*Math.sin(t*2+j)
   line(x,y,x+30,y-18,col+"66",2);line(x+30,y-18,x+61,y,col+"66",2)
  }
 }
 c.restore()
 const rainbow=["#ff466e","#ff9337","#ffeb52","#52f69a","#31caff","#8875ff","#eb6aff"]
 function plum(x,y,angle,color,size){
  c.save();c.translate(x,y);c.rotate(angle)
  A.oval(c,0,0,size,size*.35,color)
  line(-size*1.35,0,size*.8,0,W,1.4);c.restore()
 }
 function peacock(a,ally){
  c.save();c.translate(a.x,a.y);if(ally)c.scale(.68,.68)
  for(let j=-3;j<=3;j++){
   const ang=-Math.PI/2+j*.45+.06*Math.sin(t*5+j)
   const color=ally?(j%2?"#f1314e":W):rainbow[j+3]
   const x=36*Math.cos(ang),y=36*Math.sin(ang)
   plum(x,y,ang,color,25);dot(x*1.32,y*1.32,5,N);dot(x*1.32,y*1.32,2.5,Y)
  }
  A.oval(c,0,4,15,23,ally?W:"#358bd0");dot(5,-16,11,ally?R:"#1540aa")
  dot(9,-18,3,W);line(14,-15,22,-12,Y,5)
  for(let j=-1;j<2;j++)line(5,-25,5+j*7,-35,Y)
  text(ally?"nawrócony":"Tęczowy paw-dziwadło",0,ally?45:55,ally?21:15,W)
  if(!ally){box(-42,29,84,7,N);box(-42,29,84*a.hp/a.max,7,M)}
  c.restore()
 }
 if(s.flock?.allyBird)peacock(s.flock.allyBird,true)
 for(const b of s.flock?.feathers||[])plum(b.x,b.y,b.angle,b.red?R:W,14)
 if(s.flock?.tiles)for(const v of s.flock.tiles){
  dot(v.x,v.y,40,"#091530ce");dot(v.x,v.y,40,Y,3)
  if(v.hold)dot(v.x,v.y,Math.min(39,95*v.hold),M,4)
  text(v.value,v.x,v.y+8,24)
 }
 if(s.border){let n=s.border;box(0,0,n,500,"#ff482c66");box(800-n,0,n,500,"#ff482c66");box(0,0,800,n+37,"#ff482c44");box(0,456-n,800,n,"#ff482c44")}
 if(s.law){dot(400,250,53,"#d888ff4f");dot(400,250,32,"#03000b");dot(400,250,35,"#d69dff",3)}
 for(const a of s.flock?.soot||[]){
  A.oval(c,a.x,a.y,39,23,"#098ddebb")
  for(let i=0;i<2;i++)A.oval(c,a.x-10+i*20,a.y-7+i*14,17,3,"#a4f5ff")
  dot(a.x,a.y,24+6*Math.sin(t*3),"#90ffff99",2)
 }
 for(const a of s.marks)A.attack(c,s,a)
 window.Routes.draw(s,{dot,line,text,box})
 const u=r.perks,U=window.Study
 for(const a of s.trail)dot(a.x,a.y,12,"#ff6c2277")
 for(const a of s.orbs)dot(a.x,a.y,a.size,a.size>15?"#8aeaff88":"#ffee77",5)
 for(const a of s.mines)text("⚡",a.x,a.y+6,21,Y)
 if(s.well?.end>t)dot(s.well.x,s.well.y,45,"#781dd699")
 if(s.task)text("📕 B2 "+Math.ceil(s.task.end-t),s.task.x,s.task.y,23,Y)
 for(const a of s.arcs){
  let x=a.x,y=a.y
  for(let i=1;i<=6;i++){
   const nx=a.x+(a.toX-a.x)*i/6,ny=a.y+(a.toY-a.y)*i/6+(i===6?0:i%2?7:-7)
   line(x,y,nx,ny,"#69ceff95",7);line(x,y,nx,ny,W,2);x=nx;y=ny
  }
 }
 if(r.bird===14){
  const trail=s.zones.filter(z=>z.kind==="exhaust")
  c.save();c.lineCap="round";c.lineJoin="round"
  for(const [width,col] of [[68,"#11121aaa"],[48,"#34313de0"],[18,"#76584cbb"],[4,"#e19855aa"]]){
   c.beginPath()
   for(const [i,z] of trail.entries()){
    if(!i||z.x0!==trail[i-1].x||z.y0!==trail[i-1].y)c.moveTo(z.x0,z.y0)
    c.lineTo(z.x,z.y)
   }
   if(trail.length&&s.flock.until>t)c.lineTo(p.x,p.y)
   c.globalAlpha=trail.length?Math.min(1,(trail.at(-1).end-t)*2):0
   c.lineWidth=width;c.strokeStyle=col;c.stroke()
  }
  c.restore()
 }
 for(const a of s.zones)if(a.kind!=="exhaust")dot(a.x,a.y,a.kind==="wave"?65:48,a.kind==="wave"?"#ffed8b88":a.kind==="smoke"?"#070a12aa":"#ff671a77")
 if(r.bird!==11&&s.cage)dot(p.x,p.y,70,M,4)
 if(r.bird!==11&&s.brake)dot(p.x,p.y,34,Y,3)
 if(s.afterburn>t)dot(p.x,p.y,22,"#ff8212",4)
 if(u[61]&&r.hp===1)dot(p.x,p.y,178,"#7dd9ff77",2)
 for(let i=1;i<s.path.length;i++)line(s.path[i-1].x,s.path[i-1].y,s.path[i].x,s.path[i].y,Y,3)
 if(u[32])for(let i=-1;i<=1;i++){line(p.x-88,p.y+i*30,p.x+88,p.y+i*30,"#67ffe568");line(p.x+i*30,p.y-88,p.x+i*30,p.y+88,"#67ffe568")}
 if(u[29])for(const side of [-1,1])text("⚙",p.x+56*side,p.y,25,Y)
 if(u[20]&&t%5<1.6)text("🕊",p.x+36,p.y,24,M)
 if(s.flock?.dolls){
  const {dolls,broadcast}=s.flock
  c.save();c.beginPath()
  for(const a of dolls)c.lineTo(a.x,a.y)
  if(broadcast>t){c.closePath();c.fillStyle="#e11b3940";c.fill()}
  c.strokeStyle=Y;c.lineWidth=2;c.stroke()
  if(broadcast>t){
   c.clip()
   for(let j=0;j<20;j++){
    const y=40+j*48
    for(let i=-1;i<10;i++)text("★ НАШЕ РАДИО",i*165+t*52%165,y,16,"#ffdf9988")
    for(let x=0;x<s.width;x+=36)line(x,y+15,x+36,y+15+9*Math.sin(x+t*20),"#9bfaffae",2)
   }
  }
  c.restore()
  for(const a of dolls){dot(a.x,a.y,17,"#9f1f34");text("🪆",a.x,a.y+9,24)}
 }
 if(r.bird===15&&s.flock?.pad){
  const pad=s.flock.pad,{x,y,ready,combo}=pad,close=Math.hypot(x-p.x,y-p.y)<=145
  const dx=T.clamp(x,cx+42,cx+724),dy=T.clamp(y,cy+105,cy+408)
  const pink="#ff91da",edge=t<ready?"#a8adc4":close?M:pink
  c.save()
  function tile(x,y,w,h,r,color){
   c.fillStyle=color;c.beginPath();c.moveTo(x+r,y)
   c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r)
   c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.fill()
  }
  if(!close||ready>t){
   tile(dx-39,dy-24,78,48,9,edge);tile(dx-36,dy-21,72,42,7,N)
   text(ready>t?(ready-t).toFixed(1)+" s":"TABLET",dx,dy+5,14,edge)
   if(x!==dx||y!==dy){
    const ang=Math.atan2(y-dy,x-dx)
    line(dx,dy+14,dx+18*Math.cos(ang),dy+14+18*Math.sin(ang),edge,3)
   }else if(ready<=t)dot(x,y,145,"#ff91da70",2)
  }else{
   tile(x-117,y-52,234,104,14,edge);tile(x-114,y-49,228,98,12,"#10152bee")
   for(let i=0;i<3;i++){
    const u=x+72*(i-1),used=combo.includes(i+1)
    tile(u-34,y-38,68,76,9,used?"#2d354b":["#b32269","#095ca2","#6945c3"][i])
    text(used?"✓":["»","◇","ϟ"][i],u,y+2,29,used?M:W)
    text(["1 Ogień","2 Tarcza","3 Piorun"][i],u,y+24,14,W,65)
   }
   box(x-24,y+42,48,3,W)
  }
  c.restore()
 }
 for(const a of s.items){dot(a.x,a.y,15,N);text(({crumb:"🌾",heart:"💚",bread:"🍞",fake:"🥐",ice:"🧊"})[a.k],a.x,a.y+8,23);if(a.k==="fake")dot(a.x,a.y,16,R,2)}
 for(const a of s.enemies){
  const {x,y,rad,k,boss:b}=a;
  if(a.peacock){peacock(a,false);continue}
  if(k===8||k===10){
   c.save();c.translate(x,y);c.rotate(t*(.4+a.phase*.23))
   for(let j=0;j<12;j++){
    c.rotate(Math.PI/6)
    const length=rad+13+5*Math.sin(j+t*5)
    line(rad+5,0,length,0,T.colors[b]||Y,3)
   }
   c.restore()
   if(k===10&&a.phase===3){
    for(const dir of [-1,1])for(let i=0;i<7;i++)line(x+dir*56,y+14,x+dir*(168-9*i),y-92+i*19,Y,8)
   }
   if(a.blade!=null)line(x-174*Math.cos(a.blade),y-174*Math.sin(a.blade),x+174*Math.cos(a.blade),y+174*Math.sin(a.blade),R,10)
   if(a.guard>t)dot(x,y,rad+8,M,5)
   portrait(k===10?"art":b===1&&s.absolute?"absolute":b===2&&s.fireForm?"fire":b,x,y,rad,a.flash>t?W:a.phase>1?R:Y);
   box(x-rad,y+rad+3,rad*2,9,N);box(x-rad,y+rad+3,rad*2*a.hp/a.max,8,a.phase===1?M:R);
   text(k===10&&a.guard>t?"TARCZA "+Math.ceil(a.guard-t):T.foes[b]+" • "+a.phase+" • "+Math.ceil(a.hp),x,y+rad+29,16,W,165)
  }else{
   if(r.bird===19&&k!==9){
    const hue=k>=12?"#ff9251":"#52dcfe"
    c.save();c.translate(x,y)
    for(let i=0;i<4;i++){
     c.rotate(Math.PI/2);line(rad*.5,0,rad+4,0,hue,4)
     dot(rad+3,0,4,"#000")
    }
    dot(0,0,rad,"#374e64");dot(0,0,rad,k>=12?hue:"#000",k>=12?2:4)
    box(-rad*.78,-5,1.56*rad,12,N)
    for(const dir of [-1,1])dot(dir*rad*.38,0,3.8,a.flash>t?W:R)
    c.restore()
    box(x-rad,y-rad-11,rad*2,6,N);box(x-rad,y-rad-11,rad*2*a.hp/a.max,5,M)
    continue
   }
   if(a.fan)text("♫",x,y-rad-4,17,"#ff8adb")
   const color=a.elite?Y:k>=12?"#ff963e":k===11?"#85ceff":k===2?"#ec74ff":R
   dot(x,y,rad+3,color+"35");dot(x,y,rad,a.flash>t?W:N);dot(x,y,rad,color,2)
   if(k>=12||k===2||k===11){
    for(let i=0;i<6;i++){
     const angle=i*Math.PI/3+t*(k===11?-2:1)
     line(x+rad*Math.cos(angle),y+rad*Math.sin(angle),x+(rad+6)*Math.cos(angle),y+(rad+6)*Math.sin(angle),color,3)
    }
   }
   if(k>=12||a.hp<a.max||k===9){box(x-rad,y-rad-8,rad*2,5,N);box(x-rad,y-rad-8,rad*2*a.hp/a.max,5,M)}
   text(k>=12?["📚","🖨️","🗄️","📖"][k-12]:a.homework?"📕":k===11?["☄️","🛰️","✈️","🎈"][a.id%4]:["📐","📄","🧮","🔌","✏️","","","","","⚡"][k],x,y+8,rad*1.35)
  }
 }
 for(const a of s.enemies){
  if(a.friend>t)text("♥",a.x,a.y-a.rad-4,17,"#ff90d8")
  if(a.burn>t)dot(a.x,a.y,a.rad+4,"#ff8026",4);
  if(a.slow>t)dot(a.x,a.y,a.rad+7,"#76eeff",3)
 }
 for(const a of s.enemies)if(a.stun>t)text("⚡",a.x,a.y-a.rad,16,Y)
 for(const a of [s.chargeLine,s.field]){
  if(!a||a.end<t)continue
  const x=a.x??400,y=a.y??250,theta=a.dir??a.angle,len=a.x?228:198
  const dx=Math.cos(theta)*len,dy=Math.sin(theta)*len,hot=t>=a.start
  line(x-dx,y-dy,x+dx,y+dy,hot?"#ff3644aa":"#f5d87580",hot?20:5)
  line(x-dx,y-dy,x+dx,y+dy,hot?W:Y,2)
  if(hot)A.arc(c,x-dx,y-dy,x+dx,y+dy,t)
  for(const sign of [-1,1]){
   dot(x+dx*sign,y+dy*sign,15,sign>0?R:"#1860d4")
   text(sign>0?"+":"−",x+dx*sign,y+dy*sign+6,21,W)
  }
 }
 for(const a of s.fx)dot(a.x,a.y,(a.rad||138)*T.clamp(1-(a.end-t)/.32,0,1),"#ffda6988",5);
 for(const b of s.bullets){
  if(b.k?.startsWith?.("pióro")){plum(b.x,b.y,Math.atan2(b.vy,b.vx),rainbow[+b.k.slice(-1)],17);continue}
  if(b.k==="meteor"){line(b.x,b.y-23,b.x,b.y,"#ff9b43a8",8);dot(b.x,b.y,10,"#ea4924");dot(b.x,b.y,6,Y);continue}
  if(b.k==="tornado"){
   for(let j=0;j<7;j++)A.oval(c,b.x+Math.sin(j+t*14)*5,b.y+24-j*7,5+j*3,5,j%2?"#caffee":"#3ab8bb",Math.sin(t*7)*.18)
   continue
  }
  const len=Math.hypot(b.vx,b.vy)||1
  const trail=({woda:"#60eaff",ładunek:"#9661ff",opornik:Y,ogień:"#ff8426"})[b.k]||R
  line(b.x-b.vx/len*19,b.y-b.vy/len*19,b.x,b.y,trail+"77",7)
  const label={ładunek:"±",tornado:"🌪️",rakieta:"🚀",McSoul:"💀",linijka:"📏",opornik:"Ω",kartka:"📄",B2:"B2",sin:"∿","7":"7"}[b.k];
  dot(b.x,b.y,label?11:7,trail);if(label)text(label,b.x,b.y+6,b.k==="tornado"?36:18);else dot(b.x,b.y,3,W)
 }
 for(const a of s.shots){
  c.save();c.translate(a.x,a.y);c.rotate(a.dir);
  if(a.evo)dot(0,0,14,["#ffcc55","#c282ff","#68fce1","#fffce3","#ff5015","#6ce6ff"][a.weapon],3)
  const size=1+.14*U.gain(u[9]);c.scale(size,size)
  if(a.child){dot(0,0,4,Y);c.restore();continue}
  if(a.style===0||a.style===10)line(-38,0,3,0,a.style===0?Y:M,5)
  switch(a.weapon){
   case 0:line(-15,0,6,0,Y,4);dot(5,0,3,W);break;
   case 1:dot(0,0,12,Y);dot(0,0,7,W);break;
   case 2:c.rotate(t*12);text("📐",0,8,26);break;
   case 3:box(-9,-7,18,14,W);line(-6,0,5,0,N);line(-6,4,1,4,N);break;
   case 4:dot(0,0,10+a.time*27,"#ff641989");dot(0,0,7,Y);break;
   case 5:if(a.style===10)break;for(let i=-21;i<6;i+=3)line(i,6*Math.sin(i*.27),i+3,6*Math.sin((i+3)*.27),"#65f7ff",4);break
  }
  c.restore()
 }
 A.sparks(c,s,text,line,dot)
 if(s.bake&&t-s.bake.t<.62){
  const {x,y,gain}=s.bake,f=(t-s.bake.t)/.62
  c.save();c.globalAlpha=1-f*f
  for(let i=0;i<8;i++)dot(x+Math.cos(i*2.4)*43*f,y+Math.sin(i*2.4)*32*f+12*f*f,3-i%2,Y)
  text(gain?"🍞 +"+gain:"🍞",x,y-23-32*f,19,Y);c.restore()
 }
 const f=s.flock
 if(f){
  const icon=(v,a)=>{dot(a.x,a.y,16,N);text(v,a.x,a.y+7,20,Y)}
  if(r.stormLeft>0){
   const angle=t*3
   for(let j=0;j<5;j++)text("🥕",p.x+50*Math.cos(angle+j*1.257),p.y+35*Math.sin(angle+j*1.257),17)
   if(f.blast?.end>t){
    const a=f.blast,g=T.clamp(1-(a.end-t)/.35,0,1)
    dot(a.x,a.y,70*g,"#ffa82144");dot(a.x,a.y,70*g,Y,3)
    A.arc(c,a.x-50,a.y-260,a.x,a.y,t)
   }
  }
  for(const a of f.prizes)icon(a.kind,a)
  if(f.lada)icon("🚗",f.lada)
  if(f.car){
   icon(f.car.icon,f.car)
   if(f.ride>t)text("∞",p.x,p.y-32,26,Y)
  }
  if(f.job){
   const j=f.job,x=T.clamp(j.x,cx+32,cx+768),y=T.clamp(j.y,cy+96,cy+415)
   dot(x,y,27+3*Math.sin(t*5),M,2);dot(x,y,22,N)
   text(j.toB?"B":"A",x,y+8,23,M)
   text(j.toB?"DOSTARCZ":"PACZKA",x,y+45,13,W)
   if(x!==j.x||y!==j.y){
    const a=Math.atan2(j.y-y,j.x-x)
    line(x+18*Math.cos(a),y+18*Math.sin(a),x+32*Math.cos(a),y+32*Math.sin(a),M,5)
   }
  }
  for(const a of f.notes||[]){
   const u=(a.end-t)/.55
   text("♫",p.x+(a.x-p.x)*u,p.y+(a.y-p.y)*u-42*Math.sin(u*Math.PI),24,M)
  }
  for(const v of f.wind||[]){
   dot(v.x,v.y,58,"#8effff30");dot(v.x,v.y,58,M,2)
   for(let i=0;i<36;i++){
    const a=t*7+i*.36
    dot(v.x+i*1.5*Math.cos(a),v.y+i*1.5*Math.sin(a),2,W)
   }
  }
  if(f.critical)text("✦",p.x,p.y-28,24,Y)
  if(f.glide>t)text("♥",p.x,p.y-30,26,"#ff94d8")
  if(f.rope?.end>t)line(f.rope.x,f.rope.y,f.rope.toX,f.rope.toY,Y,4)
  if(f.parcel){icon("✉",f.parcel);dot(f.parcel.x,f.parcel.y,165,"#97bfff70",2)}
  for(const a of f.scrap||[])text("⚙",a.x,a.y-40*(1-(a.end-t)/.55),18,Y)
  if(f.organ){
   for(let i=0;i<9;i++){
    const x=p.x-36+i*9,h=16+18*Math.abs(Math.sin(t*5+i*.58))
    box(x,p.y-25-h,7,h,Y);box(x+2,p.y-25-h,2,h,W)
    if(i%3===0)text("♫",x,p.y-58-(t*32+i*12)%50,18,M)
   }
  }
  if(r.pet){
   function apple(x,y,n){
    c.save();c.translate(x,y);c.scale(n,n);c.shadowBlur=10;c.shadowColor=M
    c.fillStyle="#fff";c.beginPath();c.moveTo(0,-10)
    c.bezierCurveTo(-20,-20,-19,7,-8,14);c.lineTo(0,12);c.lineTo(7,14)
    c.quadraticCurveTo(13,11,15,5);c.bezierCurveTo(8,3,8,-5,14,-7)
    c.quadraticCurveTo(10,-15,0,-10);c.fill()
    c.beginPath();c.ellipse(4,-17,3,7,.7,0,Math.PI*2);c.fill();c.restore()
   }
   apple(p.x-40,p.y-36+5*Math.sin(t*4),.84)
   if(f.appleShot)apple(f.appleShot.x,f.appleShot.y,3)
  }
  if(f.helper){
   const x=p.x-60,y=p.y-48
   c.save();c.translate(x,y);A.bird(c,0,t,1);c.restore()
   text("Ełcka charytatywność",x,y-32,14,M)
  }
  if(f.year>t)text("2005",p.x,p.y-65,65,Y)
  if(f.timeStop>t)text("CZAS STOP",p.x,p.y-45,17,M)
  for(const a of f.units||[]){
   if(a.i===2||a.i===5)dot(a.x,a.y,a.radius||95,"#66ffd57a",2)
   if(a.i===1){
    const b=f.units.find(o=>o.i===3)
    if(b)line(a.x,a.y,b.x,b.y,M,3+Math.sin(22*t))
   }
   icon(["🎯","⚡","🛡","🔋","🛰","⏩"][a.i],a)
   text("Lv "+r.projects[a.i],a.x,a.y+28,13,Y)
  }
  if(f.dive)for(let i=0;i<3;i++)dot(p.x+i*8-10,p.y-22-12*Math.sin(t*7+i),3+i,"#82eaff",1)
  if(r.bird===17&&f.twins>t)for(const d of [-1,0,1]){
   c.save();c.globalAlpha=.5;c.translate(p.x+50*d,p.y+25);A.bird(c,17,t);c.restore()
  }
  if(r.bird===15&&f.turbo>t){
   for(let j=0;j<6;j++){
    const a=4*t+j*Math.PI/3
    dot(p.x+38*Math.cos(a),p.y+38*Math.sin(a),5,j%2?M:"#ff80ce")
   }
  }
  if(f.until>t&&r.bird===20){
   if(f.mask===5)line(p.x-160*Math.cos(t*4),p.y-160*Math.sin(t*4),p.x+160*Math.cos(t*4),p.y+160*Math.sin(t*4),Y,4)
   icon(["🌪","⚡","🔥","✈","📄","📏","✎"][f.mask],{x:p.x+36,y:p.y-20})
  }
  if(f.until>t&&[8,10,12,14,16].includes(r.bird)){
   for(let i=0;i<4;i++){
    const a=t*3+i*Math.PI/2
    text(({8:"ϟ",10:"♪",12:"♫",14:"»",16:["🪆","❄","♫","↩","∞","⚙"][f.film]||"✦"})[r.bird],p.x+37*Math.cos(a),p.y+37*Math.sin(a)+5,18,U.birds[r.bird][3])
   }
  }
 }
 if(s.swing&&t-s.swing.t<.23){
  const a=s.swing,k=(t-a.t)/.23,d=a.range*(.36+.64*Math.sqrt(k))
  c.save();c.translate(a.x,a.y);c.rotate(a.angle);c.globalAlpha=1-k
  c.beginPath();c.moveTo(0,0);c.arc(0,0,d,-a.half,a.half);c.closePath()
  c.fillStyle=a.slam?"#ff793d72":"#ffd87b50";c.fill()
  c.beginPath();c.arc(0,0,d,-a.half,a.half);c.strokeStyle=a.slam?"#ff973b":Y;c.lineWidth=a.slam?9:5;c.stroke()
  if(a.slam){
   for(let j=0;j<10;j++){c.rotate(Math.PI/5);line(d*.65,0,d,7,W,3)}
  }else{
   const side=s.punches%2?1:-1
   line(12,side*14,d-8,0,"#de9859",13)
   dot(d-8,0,16,N);dot(d-8,0,13,"#ee5039");dot(d-4,-5,4,W)
  }
  c.restore()
 }
 const evolution=T.form(r.semester);
 c.save();c.translate(p.x,p.y);if(r.bird!==11&&s.inv>0)dot(0,0,26,"#ffffff88",3);
 if(r.bird!==11){if(s.shield)dot(0,0,30,M,2);if(s.boost>0)dot(0,0,38,Y,5)}
 if(s.charge)dot(0,0,24+s.charge*19,Y,3);
 if(evolution&&r.bird>0&&r.bird<7)text(["","🥽","⚡","⚙️","🔥","👑","🎓","🌌","👁️","∞"][evolution],0,-18,18,Y);
 c.scale(r.risks.includes(4)?1.35:1,r.risks.includes(4)?1.35:1);
 if(f?.dive)c.globalAlpha=.45
 if(r.bird===13){
  dot(0,0,U.range(r),"#ffe29842",1.5)
  if(s.guardUp)dot(0,0,33,"#79faff",4)
  c.scale(1.18,1.18)
 }
 A.bird(c,r.bird||0,t,r.semester)
 if(r.perks[7]||evolution>=6)text("🐣",30,19,19);
 c.restore();
 if(s.aim)dot(s.aim.x,s.aim.y,13,W,2);
 if((r.curse===1||r.anomaly===1)){const v=c.createRadialGradient(p.x,p.y,110,p.x,p.y,390);v.addColorStop(0,"#0000");v.addColorStop(1,"#000d");box(cx,cy,800,500,v)}
 c.restore();
 box(0,0,800,44,N);text("S"+r.semester+" • "+(idx===0&&r.bird===19?"SAWANNA":idx===6?"ZARĘBA":T.stages[idx]),134,28,18,Y,253);
 const unlimited=r.risks.includes(2)||f?.free,empty=!unlimited&&s.ammo<U.cost(r);
 if(!unlimited){box(375,34,70,5,"#443e39");box(375,34,70*s.ammo/s.maxAmmo,5,s.ammo<=9?R:Y)}
 text("♥ "+r.hp+"/"+r.max,316,28,20,R);text((r.bird===10?"♫ ":"🍞 ")+(unlimited?"∞":s.ammo),410,28,18);
 text("ECTS "+r.cash,536,28,18,M);text([0,5].includes(idx)?Math.max(0,Math.ceil(T.duration[idx]-t))+" s":idx===1?"Misje "+s.done+"/3":"Faza "+Math.max(1,...s.enemies.map(a=>a.phase)),704,28,20);
 box(0,458,800,42,N);
 if(r.bird===13){
  box(10,76,347,24,"#071326da")
  text("Cios "+U.punch(r).toFixed(1)+"  •  "+(U.rate(r)/U.interval(r)).toFixed(1)+"/s  •  Zasięg "+U.range(r)+"  •  Odrzut +"+U.knockback(r).toFixed(1),183,92,14,Y,338)
  if(r.exam){
   box(183,46,403,28,N);text(r.exam.question+" = ?    "+Math.min(50,Math.ceil(r.exam.end-r.seconds))+" s",384,67,20,Y)
   for(const a of f.tiles||[])if(a.x<cx+32||a.x>cx+768||a.y<cy+80||a.y>cy+410){
    const ang=Math.atan2(a.y-p.y,a.x-p.x)
    text(a.value,p.x+85*Math.cos(ang),p.y+85*Math.sin(ang),16,Y)
   }
  }
 }else box(0,42,800*Math.min(1,r.xp/r.nextXP),3,M)
 if(s.recovered>t)text("+1 ♥",p.x-cx,p.y-cy-55+25*(s.recovered-t),22,M)
 if(s.wound>t){
  c.save();c.globalAlpha=(s.wound-t)/.4;c.strokeStyle=R;c.lineWidth=12;c.strokeRect(4,48,792,406)
  text("−1 ♥",p.x-cx,p.y-cy-44-30*(.4-s.wound+t),25,R);c.restore()
 }
 let tip=s.tip||(idx===0?"Fala "+(1+Math.min(4,Math.floor(t/15)))+" / 5 · "+r.xp+"/"+r.nextXP+" XP":idx===6?t<5?"Tarcza • "+Math.ceil(5-t)+" s":"Pokonaj Zarębę":s.law||s.carnot||T.attacks[s.ids[0]])
 if(r.bird===13&&idx===0)tip="Każdy chleb wzmacnia 7 statystyk • leczenie co 12 s"
 if(s.temp>0)tip+=" • "+Math.floor(s.temp)+"%"
 if(s.heat>0)tip+="  •  "+Math.floor(s.heat)+" °C";
 text(s.until>t?s.msg:empty&&r.bird===13?"Bez amunicji • 50% siły ciosu":empty&&r.bird===10?"Podejdź do wroga • organy wysysają dusze":empty?"Zbierz chleb • rezerwa za "+(Math.max(0,U.reload(r)-(s.dry||0))).toFixed(1)+" s":tip,300,485,18,s.until>t?Y:W,580);
 const charges=Number(s.dash<=0)+Number(!!u[57]&&s.dash2<=0)
 const cooldown=u[57]?Math.min(s.dash,s.dash2):s.dash
 text(u[32]?"SIATKA":charges?(u[57]?"UNIK "+charges+"/2":"UNIK GOTOWY"):"Unik "+cooldown.toFixed(1),699,485,17,charges?M:W)
 if(r.bird===16&&f?.free){
  box(347,1,126,40,"#821e2e")
  text("NASZA",397,30,26,"#fff4c9",93);text("∞",457,30,24,Y)
 }
 if(f?.label){box(6,48,171,24,"#081224cb");text(f.label,91,66,16,U.birds[r.bird][3],162)}
 if(s.comboEnd>t&&s.combo>=3)text("SERIA ×"+s.combo,723,72,19,Y)
 if(s.finale)text("ZALICZONE!",400,250,42+Math.sin((s.finale-t)*3)*12,Y)
 if(s.freeze>0){
  c.save();c.translate(400,250);c.rotate(s.freeze*2)
  for(let i=0;i<32;i++){c.rotate(Math.PI/16);line(76,0,510,0,i%2?R:Y,6)}
  c.restore()
  box(0,0,800,500,"#12051bdc");text("WYKŁADOWCA STRACIŁ CIERPLIWOŚĆ",400,177,27,R);portrait(s.rage.boss===5?"art":s.rage.boss,400,260,62+14*Math.sin(6*s.freeze),Y);text(T.foes[s.rage.boss]+" • FAZA "+s.rage.phase,400,369,29)}
};
