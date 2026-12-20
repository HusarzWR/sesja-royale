// Layered 720 × 480 arcade scenes.
window.drawPigeon=function(c,s,images){
 const P=window.Pigeon,t=s.t,z=s.scene,N="#09182e",W="#fff7df",G="#ffda59",R="#ff4967",M="#75ffcd";
 const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 const dot=(x,y,r,col,h=r,line=0)=>{c.beginPath();c.ellipse(x,y,r,h,0,0,7);if(line){c.lineWidth=line;c.strokeStyle=col;c.stroke()}else{c.fillStyle=col;c.fill()}};
 const poly=(col,...a)=>{c.beginPath();for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.fillStyle=col;c.fill()};
 const txt=(v,x,y,size,col=W,max=685)=>{c.fillStyle=col;c.textAlign="center";c.font="900 "+size+"px system-ui";c.fillText(v,x,y,max)};
 const grad=(a,b)=>{let g=c.createLinearGradient(0,0,0,480);g.addColorStop(0,a);g.addColorStop(1,b);rect(0,0,720,480,g)};
 function image(p,x,y,r){
  const img=images[p];if(!img?.naturalWidth)return;
  c.save();dot(x,y,r,N);c.clip();
  if(p==="art")c.drawImage(img,img.width*.1,0,img.width*.53,img.width*.53,x-r,y-r,2*r,2*r);
  else c.drawImage(img,x-r,y-r,2*r,2*r);
  c.restore()
 }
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
 function portrait(){
  const b=P.bosses[s.id];return s.id===1&&s.absolute?"absolute":s.id===2&&s.fire?"fire":b[0]
 }
 function hud(title,time,hint,stats){
  rect(0,0,720,53,N);txt(title,150,34,22,G,278);txt(stats,408,34,19,W,215);
  txt("♥".repeat(s.hp)+"♡".repeat(s.max-s.hp),581,34,23,R,103);txt(typeof time==="string"?time:Math.max(0,Math.ceil(time))+" s",672,34,20);
  rect(0,427,720,53,N);txt(hint,360,461,21);
  if(s.until>t){rect(175,58,370,34,N);txt(s.msg,360,82,20,G,356)}
 }
 function showArena(){
  const a=P.info(s),b=a[5],x=P.bossX(s);
  if(s.id===0){
   grad("#093148","#328675");
   for(let i=0;i<7;i++){
    let u=80+i*105,v=210+26*Math.sin(i*4);
    rect(u-4,v,8,200,"#507782");c.save();c.translate(u,v);c.rotate(t*3+i);
    for(let n=0;n<3;n++){c.rotate(2.094);poly("#b5e8de",0,0,-9,-18,0,-72,6,-18)}
    c.restore()
   }
   for(let i=0;i<3;i++){let u=165+i*195;rect(u-34,222,68,31,N);txt(s.life>24-i*12?"⚡ G"+(i+1):"✕",u,245,20,s.life>24-i*12?G:R)}
   for(let i=0;i<17;i++)rect((i*93+Math.sin(2*t)*75+720)%720,90+(i*83)%330,49,2,"#b8ffff99");
  }else if(s.id===1){
   grad("#160f2e","#572584");
   for(let i=0;i<21;i++){rect(i*36,0,1,480,"#9667c055");rect(0,i*34,720,1,"#9667c055")}
   for(let i=0;i<7;i++)txt(["∇ · E","F = ma","∫ f(x) dx","Q / ε₀"][i%4],(95+i*107)%710,135+80*Math.sin(i+t),22,"#e397ff8a")
  }else if(s.id===2){
   grad(s.fire?"#41132b":"#112754",s.fire?"#b93c1b":"#1281ad");
   for(let i=0;i<12;i++){rect(i*66,0,27,480,"#09182e44");rect(i*66,0,5,480,"#ffddaa44")}
   for(let i=0;i<36;i++)dot((71*i)%720,450-(t*75+i*67)%420,i%5+2,b)
  }else{
   grad("#1c1729","#591727");
   c.save();c.translate(360,240);
   for(let i=1;i<6;i++)dot(0,0,i*68,"#ef535f63",i*68,2);
   c.rotate(t*2);poly("#ff43505c",0,0,440,0,440,160);c.restore();
   for(let i=0;i<s.escort;i++)txt("✈",i?609:111,190,52,W);
   if(s.returning){
    const u=(t-s.returning.at)/.46;
    if(u<1)txt("🚀",s.returning.x*(1-u)+u*s.returning.to,360-170*u,36);
    else if(u<1.6)txt("💥",s.returning.to,190,56)
   }
  }
  if(z==="versus"){
   rect(0,0,720,480,"#04102baa");image(portrait(),360,153,107+Math.min(1,t)*12);
   txt("BOSS 0"+(s.round+1)+" / 03",360,31,19,b);
   txt(a[1].toUpperCase(),360,315,38);txt(a[2],360,350,24,b);
   txt("„"+a[3]+"”",360,390,19);rect(0,410,720,70,N);txt(a[4],360,450,21,G);
   rect(0,476,720*t/3,4,b);return
  }
  image(portrait(),x,153,80);dot(x,153,81,s.flash>t?W:b,81,4);
  rect(203,54,314,13,N);rect(206,57,308*s.life/s.total,7,b);
  for(const a of s.objects){
   const f=a.at-t;if(a.done||a.kind==="heart"||f>1.55)continue;
   const wall=a.kind==="wall";
   if(wall){
    rect(a.x-109,238,218,188,"#7cffbc4d");
    txt("LUKA",a.x,295,20,M);
    for(let j=0;j<720;j+=33)if(Math.abs(j-a.x)>108)txt(s.fire?"🔥":"🌊",j,a.y+10,35)
   }else{
    rect(a.x-65,244,130,182,"#ff153558");rect(a.x-65,409,130*Math.min(1,f/1.55),6,R);
    if(a.kind==="missile"){dot(a.x,360,42,R,42,4);txt(f>.65?"NAMIERZA":"UNIK!",a.x,308,18);txt("🚀",a.x,a.y,37)}
    if(a.kind==="twister")for(let j=0;j<8;j++)dot(a.x+Math.sin(j+t*13)*9,a.y-j*8,6+4*j,W,5,3);
    if(a.kind==="bolt"){txt("⚡",a.x,a.y+12,44);if(f<.21)poly(W,a.x-8,103,a.x+21,207,a.x,199,a.x+10,381,a.x-21,178,a.x+5,186)}
    if(a.kind==="piston"){rect(a.x-13,76,26,a.y-76,"#8e8992");rect(a.x-41,a.y-13,82,27,"#ffd5a3")}
   }
  }
  let hint=[s.wind>0?"Wiatr →":"← Wiatr",s.reverse?"ODWRÓCONE STEROWANIE":s.freeze>0?"CZAS ZATRZYMANY":"Przyciąganie do środka",s.fire?"Ogień i tłoki":"Ucieknij przed falą","Eskorta × "+s.escort+" • unikaj rakiet"][s.id];
  hud(a[1],s.life+" HP",hint+"   •   "+(s.shield?"🛡 Tarcza":s.timer<6&&s.skills.includes(6)?"☕ Spowolnienie":"Autoostrzał"),"BOSS "+(s.round+1)+" / 3")
 }
 if(z==="intro"){
  sky();pigeon(115+60*t,175+Math.sin(t*3)*50,1.3,true);image("art",528,196,129);
  rect(0,324,720,156,N);txt("WYDZIAŁ ELEKTRYCZNY • LOT 018",360,356,19,G);
  txt(t<4?"„Proszę państwa, spójrzmy na to zagadnienie…":"…z lotu ptaka!”",360,405,26);
  txt("Spacja lub dotyk • machaj skrzydłami",360,451,19,M);return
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
 if(z==="raid"){
  rect(0,0,720,480,"#1b443d");
  for(let i=0;i<21;i++){rect(i*36,0,1,480,"#92cd9840");rect(0,i*36,720,1,"#92cd9840")}
  for(let i=0;i<3;i++){rect(40,85+i*112,640,86,"#102d32");for(let j=1;j<11;j++)rect(j*63,89+i*112,2,78,"#57786a")}
  for(const a of s.objects){
   const {x,y}=a;
   if(a.kind==="loaf"){if(t>=a.ready||!a.ready)txt("🍞",x,y+7,27);continue}
   if(a.i===7&&t<16)continue;
   if(a.done){dot(x,y,21,W);dot(x+25,y-22,7,W);dot(x-18,y+12,10,W);continue}
   if(a.i===7){for(let dx of [-67,67])txt("🚓",x+dx,y,36);dot(x,y,41,G,41,3)}
   if(a.label==="STUDENT"||a.label==="RAPORT")txt(a.label==="STUDENT"?"🎓":"📄",x,y+10,33);
   else{rect(x-14,y-28,28,48,a.i===7?G:"#52d1ac");rect(x-11,y-20,22,10,N);rect(x-11,y+4,22,7,N)}
   txt(a.label,x,y+36,15,a.i===7?G:M)
  }
  const cy=s.y-52;
  dot(s.x,cy,34,G,34,3);rect(s.x-50,cy,100,2,G);rect(s.x,cy-45,2,90,G);pigeon(s.x,s.y,.54);
  for(const b of s.bolts)if(!b.done)txt("💩",b.x,b.y+65*(b.at-t),31);
  hud("02 • OPERACJA DZIEKAN",25,s.dean?"INCYDENT DYPLOMATYCZNY":t>=16?"Złoty samochód dziekana!":"Przesuń celownik • chleb uzupełnia zapas","Zrzuty "+s.ammo+"  •  "+s.hits+"/8");return
 }
 if(z==="alarm"){
  rect(0,0,720,480,"#2c0f1c");
  for(let j=0;j<4;j++)dot(360,220,(t*68+j*85)%340,"#ff354d66",undefined,3);
  rect(0,131,720,197,"#190e19");txt("⚠  ALARM PB",360,189,43,R);
  txt(s.dean?"INCYDENT DYPLOMATYCZNY":"NIEZNANY OBIEKT NAD KAMPUSEM",360,233,27);
  txt("Obrona przeciwlotnicza • leć w bok i ostrzeliwuj cele",360,292,21,G);return
 }
 if(z==="versus"||z==="boss"){showArena();if(z==="versus")return}
 if(z==="space"||z==="final"){
  grad("#070e2c",z==="final"?"#be7848":t<5?"#4d96c4":"#272256");
  for(let j=0;j<95;j++)dot(j*133%720,(t*71+j*53)%480,j%3+.6,W);
  if(z==="space"){
   dot(360,690+t*10,450,"#4bb9da");dot(360,690+t*10,432,"#2d4d9b");
   for(const a of s.objects)if(a.kind==="debris"&&!a.done&&a.y>55)txt(["🏢","☁️","✈️","🎈","🛰️","☄️","🛰️","🛸"][a.i],a.x,a.y+14,58);
   txt(t>13?"ISS  ▤═╪═▤":t>9?"ORBITA":"STRATOSFERA",360,118,26,"#d1d6ff");
   hud("UCIECZKA",15,t>13?"OSIĄGNIĘTO WYMAGANĄ PERSPEKTYWĘ":"Omijaj przeszkody lub zestrzel je",t>13?"∞":Math.round(100000*(t/13)**2)+" m")
  }else{
   c.save();c.translate(360,174);c.rotate(t*.14);for(let i=0;i<26;i++){c.rotate(Math.PI/13);poly("#ffe07a40",0,0,-26,-530,22,-530)}c.restore();
   dot(360,176,120,G);image("art",360,176,114);
   rect(0,0,720,50,N);txt("ZIĘBA-ZARĘBA   •   ∞ / ∞",360,33,25,G);
   if(t>16&&t<22){
    rect(95,102,530,184,"#0c3535");
    for(let i=0;i<5;i++){c.beginPath();for(let j=0;j<128;j++)c.lineTo(108+j*4,128+i*30+11*Math.sin(j+i));c.lineWidth=2;c.strokeStyle=i%2?W:G;c.stroke()}
    txt("R₁ ∥ R₂ ∥ R₃  →  ∞ ?",360,196,Math.max(11,38-5*(t-16)))
   }
   if(s.until>t){rect(130,271,460,42,N);txt(s.msg,360,299,24,R)}
   rect(0,412,720,68,N);
   txt(t<4?"DOKTOR REHABILITOWANY":t<12?"Spróbuj zaatakować!":t<15?"„A po co państwo ze mną walczą?”":t<18?"„Mieli państwo tylko spojrzeć z lotu ptaka.”":t<22?"„Teraz już wszystko widać?”":"„No. I o to chodziło.”",360,453,23,G);
   if(t>12){const f=Math.min(1,(t-12)/4);pigeon(360+118*f,365-121*f,.84);return}
  }
 }
 for(const a of s.objects)if(a.kind==="heart"&&!a.done&&a.y>80&&a.y<410)txt("💚",a.x,a.y,27);
 for(const b of s.bolts)if(!b.done){
  const r=(t-b.start)/.39;dot(z==="space"?b.x:b.x+(b.end-b.x)*r,340-(z==="boss"&&s.id===0?100:220)*r,7,W)
 }
 if(s.shield)dot(s.x,s.y,51,M,46,3);
 if(s.inv<=0||Math.floor(t*9)%2)pigeon(s.x,s.y,.94);
 if(s.skills.includes(5))pigeon(s.x+34,s.y+32,.42)
};
