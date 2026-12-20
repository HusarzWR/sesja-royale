// Layered 720 × 480 arcade scenes.
window.drawPigeon=function(c,s,images){
 const P=window.Pigeon,t=s.t,z=s.scene,N="#09182e",W="#fff7df",G="#ffda59",R="#ff4967",M="#75ffcd";
 const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 const dot=(x,y,r,col,h=r,line=0)=>{c.beginPath();c.ellipse(x,y,r,h,0,0,7);if(line){c.lineWidth=line;c.strokeStyle=col;c.stroke()}else{c.fillStyle=col;c.fill()}};
 const poly=(col,...a)=>{c.beginPath();for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.fillStyle=col;c.fill()};
 const txt=(v,x,y,size,col=W,max=685)=>{c.fillStyle=col;c.textAlign="center";c.font="900 "+size+"px system-ui";c.fillText(v,x,y,max)};
 const grad=(a,b)=>{let g=c.createLinearGradient(0,0,0,480);g.addColorStop(0,a);g.addColorStop(1,b);rect(0,0,720,480,g)};
 function pigeon(x,y,k=1,side=false){
  c.save();c.translate(x,y);c.scale(k,k);
  if(side){
   poly(N,-15,2,-40,-8,-36,12,0,13);dot(0,3,22,"#acc8d1",15);dot(15,-9,12,"#405677");dot(18,-12,4,G);dot(19,-12,2,N);poly(G,25,-12,35,-7,25,-4);
   c.rotate(Math.sin(13*t)*.95);poly("#263c57",5,0,-36,-30,-24,-4,-12,7);poly("#7394bb",3,1,-29,-21,-14,2)
  }else{
   for(let n of [-1,1]){
    c.save();c.scale(n,1);c.rotate(Math.sin(t*13)*.38);
    poly(N,3,-7,31,-15,49,-8,26,19,6,16);
    for(let i=0;i<5;i++)poly(i===2?N:"#adc6ce",7,-5,48-i*6,-9+i*6,39-i*6,-8+i*6,8,13);
    c.restore()
   }
   poly(N,-6,9,-14,31,14,31,6,9);dot(0,2,14,N,24);dot(0,5,11,"#90adbb",18);
   dot(0,-9,12,"#2aa293");dot(0,-17,11,"#33465d");poly(G,-5,-24,0,-34,5,-24);
   for(let n of [-7,7])dot(n,-19,2,G)
  }
  c.restore()
 }
 function sky(){
  grad("#328ac5","#ffe1a0");dot(588,96,53,"#ffdf85");
  for(let i=0;i<12;i++){
   let x=840-(i*257+t*46)%980,y=95+i*67%173;
   dot(x,y,74,"#fffdf391",19);dot(x+15,y-14,35,"#fffdf391",23)
  }
  for(let i=0;i<10;i++){
   const x=800-(t*88+i*102)%1020,y=350+Math.cos(i*13)*39;
   rect(x,y,101,170,"#286481");rect(x,y,101,8,"#cedcd7");
   for(let j=0;j<4;j++)rect(x+11+22*j,y+21,13,39,"#9cc4c6")
  }
 }
 function hud(title,time,hint,stats){
  rect(0,0,720,53,N);txt(title,150,34,22,G,278);txt(stats,408,34,19,W,215);
  txt("♥".repeat(s.hp)+"♡".repeat(s.max-s.hp),581,34,23,R,103);txt(typeof time==="string"?time:Math.max(0,Math.ceil(time))+" s",672,34,20);
  rect(0,427,720,53,N);txt(hint,360,461,21);
  if(s.until>t){rect(175,58,370,34,N);txt(s.msg,360,82,20,G,356)}
 }
 if(z==="fly"){
  sky();
  for(const a of s.objects){
   const x=a.x,y=a.y;if(x<-70||x>790)continue;
   rect(x-12,0,24,y-104,N);rect(x-23,y-123,46,19,R);
   if(a.i%3===0){rect(x-7,y+118,14,260,"#66372c");poly("#0c5742",x-55,y+179,x,y+100,x+55,y+179)}
   else{rect(x-16,y+104,32,260,N);for(let n=0;n<4;n++)rect(x-16,y+104+n*32,32,14,R)}
   if(!a.done){dot(x,y,38,G,56,5);txt("🍞",x,y+11,31)}
  }
  if(s.inv<=0||Math.floor(t*9)%2)pigeon(s.x,s.y,1,true);
  hud("01 • PIERWSZY LOT",20,"Machaj skrzydłami • trzymaj się obręczy","🍞 "+s.bread+"/8   ◯ "+s.rings+"/8");return
 }
};
