// All combat artwork is in arena coordinates. Mark bounds match the simulation.
window.FlightArt=(()=>{
 const themes=[
  ["Złoty kampus","#ffe090","#227ca0"],["Jesienny deszcz","#ffad47","#9e411b"],
  ["Sesja zimowa","#cefaff","#4489c8"],["Burza nad WE","#cb9fff","#56329f"],
  ["Płonący wydział","#ff8c43","#9e1628"],["Erupcja","#ffdf52","#bd3211"],
  ["Pęknięcie czasu","#f9a2ff","#642aca"],["Poza orbitą","#85fff9","#203ca4"]
 ]
 const theme=n=>themes[Math.min(n-1,7)]
 const ink="#0c101f",ivory="#fff5da",gold="#ffcb4c",tau=Math.PI*2
 function path(c,color,points,width=0){
  c.beginPath();c.moveTo(...points[0]);for(let i=1;i<points.length;i++)c.lineTo(...points[i])
  if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke()}
  else{c.closePath();c.fillStyle=color;c.fill()}
 }
 function oval(c,x,y,w,h,color,angle=0){
  c.beginPath();c.ellipse(x,y,w,h,angle,0,tau);c.fillStyle=color;c.fill()
 }
 function bird(c,id,t,semester=1){
  const [,,coat,trim]=window.Study.birds[id]
  c.save()
  const flap=Math.sin(t*14)
  for(const d of [-1,1]){
   c.save();c.scale(d,1);c.rotate(.36*flap)
   for(let j=0;j<4;j++){
    const len=(id===3?17:id===1?32:26)-j*3,y=-11+j*5
    path(c,ink,[[4,-6],[len+2,y-2],[len-4,y+6],[5,10]])
    path(c,j===2?trim:coat,[[5,-4],[len,y],[len-5,y+5],[6,9]])
   }
   c.restore()
  }
  path(c,trim,[[-5,8],[-9,18],[0,15],[9,18],[5,8]])
  oval(c,0,1,13,14,ink);oval(c,0,1,11,12,coat);oval(c,0,5,8,7,id===5?trim:ivory)
  if(id===2||id===5)path(c,coat,[[-12,-20],[0,-11],[12,-20],[9,-4],[-9,-4]])
  if(id===4||id===5)path(c,trim,[[-5,-12],[2,-22],[2,-16],[7,-19],[4,-9]])
  oval(c,0,-6,11,10,coat)
  for(const d of [-1,1]){
   oval(c,d*5,-7,id===2?5:3.7,id===2?5:4,id===2?trim:ivory)
   oval(c,d*4,-7,2,2.7,ink);oval(c,d*4+.6,-8,.7,.7,ivory)
   if(id===1||id===6)path(c,ink,[[d,-8],[10*d,-12]],2.5)
  }
  if(id===7){
   // Broad bill and a little baker's toque.
   oval(c,0,-2,7,3.8,ink);oval(c,0,-2,6,2.9,"#ffa72c")
   path(c,"#a64c14",[[-5,-1],[5,-1]],1)
   c.fillStyle=ivory;c.fillRect(-8,-18,16,6)
   for(const x of [-6,0,6])oval(c,x,x?-18:-20,5,4,ivory)
   path(c,"#dbaf7e",[[-8,-14],[8,-14]],1)
  }else{
  path(c,ink,[[-5,-4],[5,-4],[0,2]]);path(c,gold,[[-4,-4],[4,-4],[0,0]])
  }
  // Distinct silhouettes remain visible in the small arena sprites.
  const stroke=(color,width,...pts)=>path(c,color,pts,width)
  const cap=(color)=>{oval(c,0,-14,11,5,color);oval(c,5,-12,10,1.8,trim)}
  const glasses=()=>{
   stroke(ink,2,[-11,-8],[11,-8])
   for(const d of [-1,1]){oval(c,d*5,-7,4.7,3.8,ink);stroke(trim,.9,[d*5-2,-6],[d*5+1,-9])}
  }
  switch(id){
   case 0:
    path(c,"#465670",[[-11,-8],[-8,-15],[0,-17],[10,-13],[10,-9],[0,-12]])
    stroke("#8a4317",2,[-5,7],[6,7]);break
   case 8:
    stroke(ink,3,[3,-13],[-5,-20],[-13,-21])
    stroke(trim,2,[-10,-6],[-10,-13],[0,-17],[10,-13],[10,-6])
    for(const d of [-1,1])oval(c,11*d,-6,3,6,ink)
    path(c,coat,[[-9,2],[9,2],[7,11],[-7,11]])
    stroke(trim,2,[3,2],[-2,6],[2,6],[-3,11]);break
   case 9:
    cap(ink);oval(c,0,-15,2,2,gold)
    stroke("#71351e",3,[-10,1],[9,10])
    c.fillStyle=ivory;c.fillRect(-6,4,12,7);stroke(coat,1,[-6,4],[0,8],[6,4]);break
   case 10:
    oval(c,0,-12,9,4,"#55271e")
    for(const d of [-1,1]){
     oval(c,d*7,-1,3,2,ivory)
     for(let i=0;i<4;i++){
      const x=d*(12+i*3),y=-9-i*4
      stroke(gold,2,[x,y],[x,6]);oval(c,x,y,1.4,1,trim)
     }
    }
    c.fillStyle=ivory;c.fillRect(-10,4,20,7)
    for(let x=-8;x<10;x+=3)stroke(ink,1,[x,4],[x,8])
    break
   case 11:
    for(const x of [-6,0,6])oval(c,x,x?-15:-17,4,5,"#ec3035")
    stroke(ink,3,[9,8],[18,-3]);oval(c,7,9,7,5,ink);oval(c,7,8,4,3,ivory);oval(c,7,8,1.8,1.8,gold);break
   case 12:
    path(c,trim,[[-10,-11],[-8,-22],[-4,-17],[1,-23],[2,-17],[9,-19],[7,-12]])
    glasses();stroke(gold,3,[-6,9],[17,-3]);oval(c,-5,9,7,5,trim);oval(c,-4,9,2,2,ink);break
   case 13:
    for(const d of [-1,1]){
     oval(c,d*15,4,7,6,trim);oval(c,d*20,0,4,6,coat)
     stroke(ink,4,[d*16,-4],[d*24,-4]);stroke(ink,4,[d*24,-8],[d*24,0])
    }
    stroke(ink,3,[-7,1],[0,10],[7,1]);break
   case 14:
    path(c,"#ff5721",[[-6,-4],[6,-4],[0,7]]);stroke(gold,2,[-4,-2],[4,-2])
    for(const d of [-1,1]){oval(c,d*11,8,5,5,"#7ab7ce");oval(c,d*11,8,3,3,ink);oval(c,d*11,8,1,1,ivory)}
    break
   case 15:
    for(let i=0;i<4;i++)oval(c,i*3-2,-16,2.2,6-i*.65,trim,.4+i*.3)
    for(const d of [-1,1])oval(c,d*10,-1,2,3,gold)
    c.fillStyle=ink;c.fillRect(-8,3,16,10);c.fillStyle="#f78fff";c.fillRect(-6,4,12,7)
    stroke(ivory,1,[1,5],[-2,9]);break
   case 16:
    c.fillStyle="#653637";c.fillRect(-10,-19,20,7)
    for(const d of [-1,1])oval(c,10*d,-12,3,7,"#824641")
    oval(c,0,-15,2,2,gold)
    for(const d of [-1,1])oval(c,d*11,-7,3,6,ink)
    stroke(ink,3,[8,5],[15,11]);oval(c,7,5,4,5,gold,-.7)
    for(let j=3;j<=7;j+=2)stroke(ink,.8,[4,j],[10,j]);break
   case 17:
    for(const d of [-1,1]){
     path(c,coat,[[d*10,-9],[d*12,-20],[d*3,-14]])
     oval(c,d*5,-7,5.5,6,trim);oval(c,d*5,-7,4,4,ivory);oval(c,d*5+1,-7+d,1.7,2,ink)
    }
    oval(c,0,7,5,5,ink);stroke(trim,1.4,[-3,6],[0,7],[0,3]);break
   case 18:
    path(c,ink,[[-11,-14],[0,-19],[11,-14],[0,-11]]);stroke(gold,1,[9,-14],[11,-8])
    for(const d of [-1,1]){oval(c,d*5,-7,5,5,gold);oval(c,d*5,-7,4,4,ink);oval(c,d*5,-7,2,2,"#7edcff")}
    path(c,coat,[[-5,1],[0,3],[5,1],[0,10]]);break
   case 19:
    cap("#50cfe7");glasses()
    for(const d of [-1,1])oval(c,5*d,-7,3,2.2,"#60e3ff")
    stroke(coat,2,[-8,4],[0,9],[8,4]);break
   case 20:
    path(c,trim,[[-13,-12],[0,-8],[13,-12],[9,-4],[0,-5],[-9,-4]])
    for(const d of [-1,1])oval(c,d*5,-7,2,2,ink)
    path(c,ink,[[-8,2],[8,11],[8,2],[-8,11]]);break
   case 21:
    cap(trim);stroke(ink,2,[-8,2],[8,11]);stroke(ink,2,[8,2],[-8,11])
    oval(c,0,7,3,3,gold);stroke(gold,1.6,[0,7],[10,14],[18,10],[18,3],[14,6]);break
  }
  if(semester>=4){
   for(const d of [-1,1])stroke(semester>=5?gold:trim,2,[d*12,6],[d*23,10],[d*30,4])
   if(semester>=5)for(let i=0;i<6;i++)oval(c,29*Math.cos(i*1.047+t),18*Math.sin(i*1.047+t),1.5,1.5,gold)
  }
  c.restore()
 }
 function season(c,s){
  const {t,camera:{x,y}}=s,n=Math.min(8,s.r.semester),[,light,shade]=theme(n)
  c.save();c.translate(x,y)
  const g=c.createLinearGradient(0,40,120,460)
  g.addColorStop(0,shade+"85");g.addColorStop(1,light+"12")
  c.fillStyle=g;c.fillRect(0,0,800,500)
  c.globalAlpha=.35
  if(n===1){
   oval(c,677,64,59,59,light)
   for(let j=0;j<6;j++)path(c,light+"55",[[670+j*24,44],[200+j*84,470],[40+j*94,470]])
  }
  if(n===4||n===7){
   c.globalAlpha=n===4?.09+.33*Math.pow(Math.max(0,Math.sin(t*2)),10):.32
   for(let j=0;j<4;j++){
    const pts=Array.from({length:13},(_,i)=>[j*243+34*Math.sin(i*24+j+t*.35),i*42])
    path(c,shade,pts,12);path(c,light,pts,2)
   }
  }
  if(n===5||n===6){
   if(n===6){
    path(c,ink,[[72,460],[325,171],[449,171],[742,460]])
    for(let i=0;i<5;i++)path(c,light,[[380,170],[279+i*50,293],[305+i*41,306],[170+i*110,460]],4)
   }
   for(let i=0;i<36;i++)path(c,i%2?light:shade,[[i*24-40,460],[i*24,406+33*Math.sin(t*4+i)],[i*24+24,460]])
  }
  if(n===8){
   oval(c,630,167,90,90,shade);oval(c,630,167,149,25,light,-.32);oval(c,630,162,88,84,shade)
  }
  for(let i=0;i<48;i++){
   const X=(i*173+t*(n===2?61:14)+850+16*Math.sin(i+t))%850-25
   const Y=(i*113+t*(n===2?152:n===3?38:24))%500
   if(n===2&&i%3)path(c,ivory,[[X,Y],[X+6,Y+16]],1)
   else if(n===6){const f=Y/500;oval(c,381+(i%13-6)*41*f,174-520*f+810*f*f,3,5,light)}
   else oval(c,X,n>=5?500-Y:Y,n===2?8:i%3+1,n===2?3:i%3+1,light,i+t)
  }
  c.restore()
 }
 function paper(c,x,y,angle,size){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size)
  c.fillStyle=ink;c.fillRect(-21,-27,42,54);c.fillStyle=ivory;c.fillRect(-19,-25,38,50)
  for(let i=0;i<5;i++){c.fillStyle="#625155";c.fillRect(-14,-18+7*i,25-i%2*8,2)}
  for(const d of [-1,1])path(c,"#ce1639",[[d*12,-8],[-d*12,18]],4)
  c.restore()
 }
 function arc(c,x,y,u,v,t){
  const pts=Array.from({length:17},(_,i)=>[x+(u-x)*i/16,y+(v-y)*i/16])
  for(let i=1;i<16;i++)pts[i][Math.abs(u-x)>Math.abs(v-y)?1:0]+=Math.sin(i*23+t*47)*7
  path(c,"#be52ff99",pts,8);path(c,"#ffefff",pts,2)
 }
 function attack(c,s,a){
  const {w,h,k,start,live}=a,t=s.t,hot=t>=start,f=hot?(t-start)/live:1-(start-t)/(start-(a.born??start-1))
  c.save();c.translate(a.x,a.y)
  const X=-w/2,Y=-h/2
  c.fillStyle=hot?"#ff223678":"#ff484028";c.fillRect(X,Y,w,h)
  c.strokeStyle=hot?ivory:"#ff5663";c.lineWidth=hot?3:2;c.strokeRect(X,Y,w,h)
  c.beginPath();c.rect(X,Y,w,h);c.clip()
  if(!hot){
   c.fillStyle=gold;c.fillRect(X,Y,w*f,4);c.fillRect(X,Y,4,h*f)
   c.globalAlpha=.27+f*.42
  }
  switch(k){
   case "fala":
    for(let j=0;j<3;j++){
     const pts=[[X,-Y]]
     for(let i=0;i<=w+6;i+=6)pts.push([X+i,Y+16+j*21+11*Math.sin(t*10+i*.064+j)])
     pts.push([-X,-Y]);path(c,(s.fireForm?["#ffd455","#ff760f","#ad1912"]:["#d7ffff","#18befe","#1e55aa"])[j],pts)
    }break
   case "nalot":
    c.translate(0,Y+f*h)
    path(c,gold,[[-5,0],[0,-80],[6,0]])
    path(c,ivory,[[0,36],[-6,4],[-20,-13],[-5,-8],[0,-25],[5,-8],[20,-13],[6,4]])
    oval(c,0,8,3,8,ink);break
   case "sieć":
    for(let i=0;i<6;i++){
     c.save();c.translate(0,(i*88+t*95)%530-265);c.rotate(t*10+i)
     for(let j=0;j<3;j++){c.rotate(tau/3);path(c,"#95ffda",[[0,0],[29,-8],[10,6]])}
     oval(c,0,0,6,6,gold);c.restore()
    }break
   case "tłok":
    c.translate(0,Y+h*(hot?1-.32*f:f*.83))
    c.fillStyle="#9aa7bf";c.fillRect(-11,-500,22,500);c.fillStyle=ink;c.fillRect(-32,-59,64,59)
    for(let i=0;i<4;i++){c.fillStyle=i===3?gold:ivory;c.fillRect(-30,-56+14*i,60,8)}break
   case "CAD":{
    const corners=Array.from({length:4},(_,i)=>[61*Math.cos(t*2+i*tau/4),24*Math.sin(t*2+i*tau/4)])
    for(const d of [-1,1]){
     const pts=corners.map(([x,y])=>[x,y+d*39]);pts.push(pts[0])
     path(c,"#60b7ff66",pts);path(c,"#a4ffff",pts,3)
    }
    for(const [x,y] of corners)path(c,ivory,[[x,y-39],[x,y+39]],2)
    break
   }
   case "HOMEWORK":
    for(let i=0;i<13;i++)paper(c,425-(t*450+i*68)%870,9*Math.sin(i+t*10),i+t*6,.86)
    break
   case "mm":
    for(let i=0;i<55;i++){c.fillStyle=ivory;c.fillRect(X,i*10-260+t*50%10,i%5?7:16,2)}
    path(c,hot?ivory:gold,[[0,Y],[0,-Y]],hot?9:2);break
   case "kabel":case "przewód":arc(c,X,0,-X,0,t);break
   case "huragan":case "elektryczny wir":case "rakieta EM":case "nalot cieplny":
    c.rotate(t*7);for(let i=0;i<5;i++){c.rotate(tau/5);arc(c,0,0,62,20,t)}break
   default:paper(c,0,hot?0:30*(f-1),hot?-.17:1-f,hot?1.55+.45*(1-f):.6+f)
  }
  c.restore()
 }
 function sparks(c,s,text,line,dot){
  for(const b of s.bursts||[]){
   const f=(s.t-b.t)/(b.boss?.94:.38)
   if(f>=1)continue
   c.save();c.globalAlpha=1-f
   const radius=(b.boss?164:31)*Math.sqrt(f)
   dot(b.x,b.y,radius,b.color,b.boss?8:2)
   for(let i=0;i<(b.boss?36:8);i++){
    const x=Math.cos(i*2.4)*radius,y=Math.sin(i*2.4)*radius
    line(b.x+x*.8,b.y+y*.8,b.x+x*1.35,b.y+y*1.35,i%2?ivory:b.color,b.boss?5:2)
   }
   c.restore()
  }
  for(const a of s.hits||[]){
   const f=(s.t-a.t)/.6
   if(f>=1)continue
   const x=a.x+Math.sin(a.t*19)*15,y=a.y-20-f*36
   c.save();c.globalAlpha=Math.min(1,2*(1-f))
   if(f<.3)for(let j=0;j<5;j++){
    const d=j*tau/5+f,l=(a.crit?42:25)*f*3
    line(a.x,a.y,a.x+l*Math.cos(d),a.y+l*Math.sin(d),a.crit?gold:ivory,3)
   }
   if(!s.hideNumbers){
    const val=(a.crit?"✦ ":"")+Math.ceil(a.amount),size=a.crit?25:16
    text(val,x+1,y+2,size,ink);text(val,x,y,size,a.crit?gold:ivory)
   }
   c.restore()
  }
 }
 return {theme,bird,season,attack,arc,sparks,oval}
})()
