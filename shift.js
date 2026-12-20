// The Last Shift — cosmetic encounter. No access to answers or scoring.
window.LastShift=(()=>{
 const stages=["Kitchen Nightmare","Drive Thru","Deep Freeze","Final Speaking"];
 const duration=12*stages.length;
 const badges=["Minimum Wage Warrior","McZgon","Fast Food","B2 nie wystarczyło","Pracownik miesiąca"];
 const goals=["Ucieknij Angielce","Daj się złapać","Ucieknij bez obrażeń","Strać ostatnie serce przez podręcznik","Zbierz wszystkie 12 nuggetsów"];
 const cache=new Map();
 function read(k){try{return localStorage.getItem(k)??cache.get(k)}catch{return cache.get(k)}}
 function save(k,v){cache.set(k,v);try{localStorage.setItem(k,v)}catch{}}
 const id=s=>"sr.release1.shift.run."+(s.runId??s.missionId);
 const key=u=>"sr.release1.shift.medals."+JSON.stringify(u||null);
 function collection(u){
  const box=document.createElement("details"),got=read(key(u))||"";
  box.className="azCollection";
  box.innerHTML="<summary>🍟 The Last Shift · "+got.length+"/5</summary>"+badges.map((b,i)=>"<p>"+(got.includes(i)?"🏅 ":"◇ ")+b+"<small>"+goals[i]+"</small></p>").join("")+"<small>Na tym urządzeniu · poza rankingiem</small>";
  return box;
 }
 function power(type){
  const fx=document.createElement("div");
  fx.className="lsPower "+type;fx.setAttribute("aria-hidden","true");
  fx.innerHTML=(type==="soul"?'<div class="lsGhost">💀<span>👕</span></div>':"")+Array.from({length:9},(_,i)=>'<span style="--x:'+(8+i*10)+'%;--delay:'+((i*7)%9*.06)+'s">'+(type==="soul"?"🍟":"📄")+"</span>").join("")+"<b>"+(type==="soul"?"Would you like fries with that?":"ENGLISH HOMEWORK")+"</b>";
  return fx;
 }
 // Each object is scheduled by the time it reaches the runner.
 const events=[
  [2.4,"fries"],[2.8,"gold"],[4.9,"box"],[6,"gold"],[7.5,"oil"],[9.6,"fries"],[10,"gold"],
  [13,"book"],[14.1,"gold"],[15.2,"box"],[15.6,"gold"],[17.2,"letter"],[18.9,"oil"],[20.6,"book"],[21.6,"gold"],[22.5,"fries"],
  [25.2,"shake"],[26.9,"ice"],[27.3,"gold"],[29.3,"mist"],[30.1,"gold"],[31.2,"ice"],[33.3,"mist"],[34.9,"ice"],[35.3,"gold"],
  [36.9,"spell"],[38.5,"box"],[38.9,"gold"],[40.0,"book"],[41.5,"spell"],[42.3,"gold"],[43.1,"oil"],[44.6,"letter"],[46.1,"fries"],[46.5,"gold"]
 ];
 
 const totalGold=events.filter(([,type])=>type==="gold").length;
 const dist=t=>255*t+55*Math.max(0,t-12)+60*Math.max(0,t-36);
 const jet=a=>a.type==="mist"||a.type==="ice";
 function init(){
  return {t:0,y:0,v:0,duck:false,hp:3,gold:0,shield:false,blocked:0,hits:0,safe:0,items:events.map(([at,type],i)=>({at,type,x:200+dist(at),high:["book","letter","spell","mist"].includes(type),raised:type==="gold"&&events[i-1][0]>at-.6,label:["PRESENT PERFECT","VOCABULARY","HOMEWORK"][i%3]}))};
 }
 function step(s,dt,sound){
  s.t+=dt;
  s.v-=1500*dt;s.y=Math.max(0,s.y+s.v*dt);if(!s.y)s.v=0;
  for(const a of s.items){
   if(a.done)continue;
   const dx=a.x-dist(s.t)-200;
   if(a.type==="shake"){
    if(Math.abs(dx)<34&&s.y<55){
     a.done=true;s.shield=true;sound(1319,.2);
    }
    continue;
   }
   if(jet(a)){
    // Fixed vents fire across the room after an on-screen warning.
    if(a.at-s.t<1.35&&!a.warned){a.warned=true;sound(a.high?330:660,.12)}
    if(Math.abs(a.at-s.t)>.085)continue;
   }
   if(a.type==="gold"){
    if(Math.abs(dx)<32&&Math.abs(s.y-(a.raised?95:0))<54){
     a.done=true;s.gold++;s.hp=Math.min(3,s.hp+1);sound(1046,.12);
    }
   }else if((jet(a)||Math.abs(dx)<30)&&s.t>=s.safe&&(a.high?(!s.duck||s.y>0)&&(jet(a)||s.y<76):s.y<38)){
    if(s.shield){a.done=true;s.shield=false;s.blocked=s.t+1;s.safe=s.t+.8;sound(880,.23);continue}
    a.done=true;s.hp--;s.hits++;s.safe=s.t+1.1;sound(80,.32);
    if(!s.hp){s.killer=a.type;return "soul"}
   }
  }
  if(s.t>=duration)return "paper";
 }
 function paint(c,s){
  const t=s.t,d=dist(t),stage=Math.min(stages.length-1,Math.floor(t/12)),floor=268;
  const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h)};
  const text=(v,x,y,size,color="#fff4d0")=>{c.font="900 "+size+"px monospace";c.textAlign="center";c.fillStyle=color;c.fillText(v,x,y)};
  const poly=(col,...p)=>{c.fillStyle=col;c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill()};
  const circle=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()};
  const dark="#180e23",red="#df2043",gold="#ffcd43",white="#fff4d6";
  const bg=c.createLinearGradient(0,0,0,268);
  bg.addColorStop(0,["#1e1636","#131531","#071f3b","#250620"][stage]);bg.addColorStop(1,["#ae5361","#644579","#329bbc","#fb492c"][stage]);
  rect(0,0,720,340,bg);
  if(stage===1||stage===3){
   circle(555,82,50,stage===1?"#ffdb98":"#ff3a52");
   for(let i=0;i<60;i++)rect((i*73+720-d*.03%720)%720,i*47%146,2,2,"#ffdfb099");
   for(let x=-d*.12%85,i=Math.floor(d*.12/85);x<740;x+=85,i++){
    let y=110+44*Math.sin(i*7);
    rect(x,y,84,240,dark);if(stage===3)poly(dark,x,y,x+42,y-60,x+84,y);
    for(let k=0;k<4;k++)for(let j=0;j<4;j++)rect(x+9+k*18,y+12+j*23,8,13,(j+k+i)%3?"#432542":"#ff9b48");
   }
  }
  for(let x=-d*.42%360;x<740;x+=360){
   if(stage===0){
    rect(x,0,7,268,"#301631");rect(x,49,360,6,dark);
    rect(x+19,30,318,7,"#fbcca5");rect(x+24,37,308,3,"#ffae7788");
    rect(x+20,67,211,85,"#3a1830");rect(x+24,71,203,77,"#150f24");
    text("NIGHT MENU",125+x,92,16,gold);
    for(let n=0;n<3;n++){rect(x+42,103+n*12,113,4,"#9c6870");rect(x+178,103+n*12,31,4,gold)}
    rect(x+243,67,98,85,red);text("M",x+292,133,66,gold);
    rect(x,175,360,14,"#d49689");rect(x,189,360,79,"#44253d");
    for(let i=0;i<4;i++){rect(x+4+i*90,193,82,68,"#61384a");rect(x+26+i*90,198,39,5,dark)}
   }else if(stage===1){
    rect(x+62,93,9,175,"#321c36");rect(x+4,74,130,48,red);text("DRIVE THRU",x+69,95,16);text("➜",x+69,115,22,gold);
    rect(x+164,200,163,53,"#42213f");rect(x+198,173,85,27,"#30162f");rect(x+208,178,65,21,"#977598");
    for(let j of [192,298])circle(x+j,250,17,dark);
   }else if(stage===2){
    rect(x,48,355,204,"#143958");rect(x+5,53,345,194,"#1d5777");
    for(let k=0;k<8;k++)rect(x+10+k*43,55,3,190,"#164863");
    for(let k of [80,274]){
     c.save();c.translate(x+k,134);circle(0,0,66,"#0a2b47");circle(0,0,60,"#4787a0");circle(0,0,56,"#102d47");
     c.rotate(t*3);
     for(let i=0;i<5;i++){c.rotate(Math.PI*2/5);poly("#37728a",0,0,4,-47,30,-39,19,-18)}
     circle(0,0,11,"#99e7f2");c.restore()
    }
    rect(x+122,65,112,34,"#082841");text("−18 °C",x+178,89,22,"#94faff");
    for(let k=0;k<12;k++)poly("#b3f6ff",x+k*30,43,x+k*30+20,43,x+k*30+9,61+17*Math.sin(k*12));
    for(let i=0;i<50;i++)rect(x+(i*59+t*18)%360,48+(i*37+t*44)%215,3,3,"#dffaff99");
   }else{
    for(let j of [0,180]){rect(x+j,0,17,268,dark);rect(x+j+3,0,3,268,"#772034")}
    text("SPEAK OR FAIL",x+90,145,17,"#ff9881");
    for(let j=0;j<18;j++){let l=x+j*20;poly("#ff782c",l-20,268,l+8,218+20*Math.sin(6*t+j),l+19,268)}
   }
  }
  rect(0,268,720,72,dark);rect(0,268,720,6,gold);
  for(let x=-d%72;x<740;x+=72){rect(x,277,68,16,"#47223a");rect(x,296,68,4,"#753044");poly("#b64c3c",x,323,x+24,303,x+42,303,x+18,323)}
  if(t>duration-2){let x=200+dist(duration)-d;rect(x,122,102,146,"#39926c");rect(x+6,128,90,140,"#95ffd4");text("EXIT ➜",x+51,112,22)}
  if(stage===2){
   rect(0,268,720,6,"#9ff4ff");
   for(const a of s.items){
    const left=a.at-t;
    if(!jet(a)||left>1.35||left<-.12)continue;
    const y=a.high?193:238,active=left<=.085;
    rect(0,y,720,30,active?"#6aeaff":"#8cffff38");
    if(active)rect(0,y+9,720,12,"#fff");
    else for(let x=0;x<720;x+=32)rect(x,y+14,17,3,"#bdfaff");
    rect(235,62,250,57,dark);
    const cue=a.high?"↓ KUCNIJ":"↑ SKOCZ";
    text(left>.5?cue+" ZA "+left.toFixed(1)+" s":cue+"!",360,94,left>.5?21:26,left>.5?"#b0faff":gold);
    rect(235,109,250*Math.max(0,left/1.35),7,"#54fff3");
   }
  }
  // Winged pursuer, articulated around the shoulders.
  c.save();c.translate(65+(3-s.hp)*26,153+8*Math.sin(t*5));c.scale(stage===3?1.19:1,stage===3?1.19:1);
  for(let side of [-1,1]){
   c.save();c.scale(side,1);c.rotate(Math.sin(t*7)*.23);
   poly("#aa1243",0,6,40,-61,95,-75,69,-41,87,-35,60,-15,66,-2,31,6,23,24);
   for(let i=0;i<3;i++)poly(dark,7,5,39,-53+18*i,90-13*i,-69+30*i,64-12*i,-40+24*i,20,19);
   c.restore()
  }
  poly(dark,-19,0,17,0,28,56,51,83,0,67,-44,93,-27,46);
  poly("#90113d",0,6,18,14,9,39,29,70,-7,44);
  circle(0,-17,27,dark);rect(-12,-27,32,28,"#eea081");
  for(let k of [-1,1]){poly("#590e2c",k*9,-34,k*29,-61,k*24,-26);rect(2+k*10,-19,8,5,red)}
  poly(dark,-22,-14,-13,-43,27,-37,14,-30,3,-33,-17,-10);
  rect(0,-6,9,3,dark);rect(11,10,37,10,dark);circle(52,12,7,"#ffa281");c.restore();
  if(s.shield){
   const cy=floor-s.y-(s.duck&&!s.y?21:40);
   circle(200,cy,49,"#35e3ff38");c.strokeStyle="#77ffff";c.lineWidth=3;c.stroke();
  }
  if(t<s.blocked)text("BLOK!",200,129,24,"#aaffff");
  // Runner.
  const crouch=s.duck&&!s.y,run=Math.sin(t*19);
  c.save();c.translate(200,floor-s.y);if(s.hp&&t<s.safe&&Math.floor(t*12)%2)c.globalAlpha=.4;
  if(crouch)c.scale(1.2,.46);
  for(let side of [-1,1]){
   let f=side*(s.y?15:run*16);
   poly("#101122",-10,-28,9,-28,f+5,-6,f-6,-5);rect(f-7,-7,19,7,white);
  }
  rect(-14,-49,28,26,red);rect(-11,-37,23,14,dark);text("M",4,-38,11,gold);
  rect(-13,-69,28,21,"#ffb781");rect(-15,-67,10,14,"#5d2931");rect(7,-64,4,6,dark);rect(11,-54,6,3,dark);
  rect(-15,-77,28,10,red);rect(-15,-69,39,4,red);text("M",5,-69,10,gold);
  for(let k of [-1,1]){let x=k*(14+6*run);rect(x-5,-46,10,15,"#bf1735");rect(x-4,-32,9,8,"#ffba80")}
  c.restore();
  for(const a of s.items){
   let x=a.x-d;
   if(a.done||jet(a)||x<-80||x>800)continue;
   c.save();c.translate(x,a.high?211:a.raised?141:242);
   if(a.type==="shake"){
    circle(0,0,26,"#31f8ff66");rect(4,-34,5,18,white);poly("#20e8ff",-17,-15,17,-15,12,22,-12,22);
    rect(-19,-18,38,5,white);text("M",0,12,19,dark);
    rect(-94,-79,188,30,dark);text("McFlurry • TARCZA",0,-58,17,"#77ffff");
   }else if(a.type==="gold"){
    c.translate(0,4*Math.sin(t*7));circle(0,0,18,"#ffd02555");circle(0,0,13,gold);circle(0,0,10,"#ed8429");text("+",0,6,20);
   }else if(a.high){
    rect(-24,-15,48,30,"#ff2348");rect(-21,-12,42,24,"#510e35");
    if(a.type==="book"){rect(-18,-10,5,21,gold);text("B2",5,7,18)}
    else text(a.type==="letter"?"A":"!",0,8,24);
    text("▼",0,33,16);if(a.type==="spell"){rect(-74,-44,148,23,dark);text(a.label,0,-28,15)}
   }else if(a.type==="fries"){
    for(let i=-3;i<=3;i++)rect(i*6,-21+5*Math.sin(i),5,31,gold);
    rect(-20,-6,42,32,red);text("M",0,20,24,gold)
   }else if(a.type==="oil"){poly("#ff5b15",-26,26,-18,-9,0,10,11,-16,27,26);rect(-26,18,53,8,gold)}
   else{rect(-22,-17,44,43,"#ed923f");rect(-18,-13,36,35,"#713024");text("×",0,15,34)}
   c.restore()
  }
  rect(0,0,720,39,"#0c091ee8");
  text("0"+(stage+1)+" / "+stages[stage].toUpperCase(),153,26,19);
  text("♥".repeat(s.hp)+"♡".repeat(3-s.hp),454,27,25,"#ff5775");
  if(s.shield)text("◈",373,27,25,"#77ffff");
  text("✦ "+s.gold+"/"+totalGold,567,26,19,gold);text(Math.ceil(duration-t)+" s",666,26,20);
  rect(0,39,720*Math.min(1,t/duration),4,gold);
 }
 function play(session,user,demo=false){
  return new Promise(resolve=>{
   const dlg=document.createElement("dialog");if(!dlg.showModal)return resolve();
   dlg.className="lsDialog";
   dlg.innerHTML='<header><b>THE LAST SHIFT</b><button class="lsMute">Dźwięk ✓</button><button class="lsQuit">Pomiń ✕</button></header><main></main>';
   document.body.append(dlg);dlg.showModal();
   const q=s=>dlg.querySelector(s),main=q("main"),s=init();
   let audio,muted=false,frame,clock,beat=0,playing=false,paused=false,finished=false;
   function sound(hz,len=.08,volume=.05){
    if(!audio||muted)return;
    const o=audio.createOscillator(),g=audio.createGain(),now=audio.currentTime;
    o.type="triangle";o.frequency.value=hz;o.connect(g);g.connect(audio.destination);
    g.gain.setValueAtTime(volume,now);g.gain.exponentialRampToValueAtTime(.0001,now+len);o.start();o.stop(now+len);
   }
   q(".lsMute").onclick=e=>{muted=!muted;e.target.textContent="Dźwięk "+(muted?"×":"✓")};
   q(".lsQuit").onclick=()=>dlg.close();
   dlg.onclose=()=>{
    playing=false;cancelAnimationFrame(frame);clearTimeout(clock);audio?.close();
    document.removeEventListener("visibilitychange",hide);dlg.remove();resolve()
   };
   function hide(){if(document.hidden&&playing&&!paused)toggle()}
   document.addEventListener("visibilitychange",hide);
   const portrait=()=>'<div class="lsPortrait"><img src="'+window.SR_PORTRAITS[0]+'" alt="Angielka"></div>';
   function end(type){
    if(finished)return;
    finished=true;playing=false;
    const won=type==="paper";
    let earned="";
    if(!demo){
     save(id(session),type);
     let got=read(key(user))||"";
     [won,!won,won&&!s.hits,s.killer==="book",s.gold===totalGold].forEach((ok,i)=>{
      if(ok&&!got.includes(i)){got+=i;earned+=" 🏅 "+badges[i]}
     });save(key(user),got);
    }
    sound(won?784:55,.7);
    main.innerHTML='<section class="lsEnd '+type+'">'+portrait()+'<div><small>'+(won?"WYJŚCIE AWARYJNE • 03:00":"EMPLOYEE OF THE MONTH • 1999–2026")+'</small><h2>'+(won?"Zmiana skończona!":"He didn’t know the third conditional.")+'</h2><p>'+(won?"“You can run, but you can’t skip attendance.”":"“Next, please.”")+'</p><strong>BEST / '+(won?"English Homework":"McSoul")+'</strong><p>'+(s.t?'✦ '+s.gold+' / '+totalGold+' nuggetsów':'')+earned+'</p><button class="lsAgain">▶ Pokaż moc</button> <button class="lsBack">'+(demo?"Wróć do podglądu":"Wróć do gry")+'</button></div></section>';
    q(".lsQuit").textContent="Zamknij ✕";
    q(".lsAgain").onclick=()=>{q(".lsPower")?.remove();q(".lsPortrait").append(power(type))};
    q(".lsBack").onclick=()=>dlg.close();
    q(".lsAgain").click();q(".lsBack").focus()
   }
   function jump(){if(playing&&!paused&&!s.y){s.duck=false;s.v=590;s.y=.1;sound(523)}}
   function toggle(){paused=!paused;s.duck=false;q(".lsPause").textContent=paused?"▶ Wznów":"Ⅱ Pauza"}
   dlg.onkeydown=e=>{
    if(!playing)return;
    const k=e.code;
    if(["Space","ArrowUp","ArrowDown","KeyP","KeyW","KeyS"].includes(k)){
     e.preventDefault();if(e.repeat)return;
     if(k==="KeyP")toggle();
     else if(k==="ArrowDown"||k==="KeyS")s.duck=true;else jump();
    }
   };
   dlg.onkeyup=e=>{if(["ArrowDown","KeyS"].includes(e.code))s.duck=false};
   function start(){
    clearTimeout(clock);playing=true;
    main.innerHTML='<canvas width="720" height="340" aria-label="Pościg przez restaurację"></canvas><div class="lsKeys"><button class="lsJump">↑ Skok</button><button class="lsPause">Ⅱ Pauza</button><button class="lsDuck">↓ Przytrzymaj</button></div>';
    const ctx=q("canvas").getContext("2d");
    q(".lsJump").onpointerdown=jump;
    q(".lsJump").onclick=e=>{if(!e.detail)jump()};
    q(".lsPause").onclick=toggle;
    const duck=q(".lsDuck");
    duck.onpointerdown=e=>{duck.setPointerCapture(e.pointerId);s.duck=true};
    duck.onlostpointercapture=duck.onpointerup=duck.onpointercancel=()=>s.duck=false;
    let prev=performance.now();
    function loop(now){
     let dt=Math.min(.09,(now-prev)/1000);prev=now;
     if(!paused){
      while(dt>0){
       const part=Math.min(dt,1/120),result=step(s,part,sound);
       if(result){
        playing=false;
        paint(ctx,s);
        q(".lsKeys").remove();
        if(result==="soul"){
         sound(955,.14);
         const cap=document.createElement("div");cap.className="lsCap";cap.textContent="M";main.append(cap);
         main.classList.add("lsCaught");
        }
        clock=setTimeout(()=>{main.classList.remove("lsCaught");end(result)},result==="soul"?1450:450);
        return;
       }
       dt-=part;
      }
      if(s.t>=beat){sound([110,165,110,220,110,196,147,165][Math.floor(beat*4)%8],.15,.036);beat+=.32-.045*Math.floor(s.t/12)}
      paint(ctx,s)
     }
     frame=requestAnimationFrame(loop)
    }
    paint(ctx,s);frame=requestAnimationFrame(loop)
   }
   function intro(){
    try{audio=new AudioContext();audio.resume()}catch{}
    sound(920,.25);
    main.innerHTML='<section class="lsIntro"><div><small>McDonald’s • BIAŁYSTOK • 02:47</small><h2>“Good evening. I’d like to place an order.”</h2><button>▶ Od razu do pościgu</button></div></section>';
    q("section button").onclick=start;
    clock=setTimeout(()=>{
     sound(920,.18);q("h2").textContent="„Yyy… small, medium czy duży?”";
     clock=setTimeout(()=>{
      sound(65,.9);q("section").classList.add("lsHell");q("h2").textContent="THIS IS WHY ENGLISH IS IMPORTANT.";
      clock=setTimeout(start,1900)
     },1800)
    },2200)
   }
   main.innerHTML='<section class="lsIntro"><div><small>02:47　/　BIAŁYSTOK　•　NOCNA ZMIANA</small><h2>The Last Shift</h2><p>Przetrwaj 48 sekund. Przeskakuj przeszkody na ziemi <b>↑</b> i przytrzymaj <b>↓</b> pod pociskami. Złoty nugget przywraca ♥. W mroźni McFlurry blokuje jedno trafienie.</p><button class="lsGo">▶ Zacznij zmianę</button>'+(demo?'<footer>Podgląd bez zapisu <button class="lsIce">❄ Mroźnia</button> <button data-end="paper">Ucieczka</button> <button data-end="soul">McZgon</button></footer>':"")+'</div></section>';
   if(demo)q(".lsIce").onclick=()=>{
    s.t=beat=24;
    for(const a of s.items)if(a.at<24)a.done=true;
    try{audio=new AudioContext();audio.resume()}catch{}
    start();
   };
   q(".lsGo").onclick=intro;q(".lsGo").focus();
   dlg.querySelectorAll("[data-end]").forEach(b=>b.onclick=()=>end(b.dataset.end));
  });
 }
 if(new URLSearchParams(location.search).has("shift")&&!document.querySelector("dialog[open]")){
  (async()=>{while(true){
   let started=false;
   const pending=play(null,null,true);
   const dlg=document.querySelector(".lsDialog");
   if(!dlg)break;
   dlg.addEventListener("click",e=>{started=e.target.matches(".lsBack")});
   await pending;if(!started)break;
  }})();
 }
 return {play,power,collection,form:session=>read(id(session))};
})();
