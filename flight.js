// Z lotu ptaka — local cosmetic encounter, independent of votes.
window.Flight=(()=>{
 const art="./assets/zieba.webp",avatar=window.SR_PORTRAITS[18];
 const local=new Map(),run=s=>"sr.fly.run."+(s.runId??s.missionId),key=u=>"sr.fly.badges."+JSON.stringify(u||null);
 function get(k){try{return local.get(k)??localStorage.getItem(k)??""}catch{return local.get(k)||""}}
 function put(k,v){local.set(k,v);try{localStorage.setItem(k,v)}catch{}}
 const medals=[["Z lotu ptaka","Doleć ponad chmury"],["Chleb powszedni","Zbierz 8 kromek"],["Nalot dywanowy","Traf 5 celów"],["Zemsta studenta","Traf auto dziekana"],["Top Gołąb","Doleć bez obrażeń"],["Windows Defender","Rozbij się o szybę"]];
 function collection(u){
  const got=get(key(u)),box=document.createElement("details");
  box.className="azCollection";
  box.innerHTML="<summary>🪶 Z lotu ptaka · "+got.length+"/6</summary>"+medals.map(([name,goal],i)=>"<p>"+(got.includes(i)?"🏅 ":"◇ ")+name+"<small>"+goal+"</small></p>").join("")+"<small>Na tym urządzeniu · poza rankingiem</small>";
  return box;
 }
 function power(type){
  const fx=document.createElement("div");
  fx.className="pbFlyFx "+type;fx.setAttribute("aria-hidden","true");
  fx.innerHTML=(type==="glass"?'<strong>🐦</strong><img alt="" src="./powers/shattered.svg">':"")+Array.from({length:8},(_,i)=>'<i style="left:'+(i*11)+'%;--lag:'+((i*3)%8*.075)+'s">'+(type==="glass"?"🪶":"🕊️")+"</i>").join("")+"<b>"+(type==="glass"?"TWARDE LĄDOWANIE":"WŁADCA PRZESTWORZY")+"</b>";
  return fx;
 }
 const clamp=x=>Math.min(1,Math.max(-1,x));
 const names=["Nauka latania","Nalot na kampus","Naruszenie przestrzeni","Ponad chmurami"];
 const phase=t=>t<13?0:t<26?1:t<46?2:3;
 const targets=["AUTO","STUDENT","RAPORT","DZIEKAN","AUTO","RAPORT","STUDENT"];
 const fall=.55;
 function init(t=0,fire=false){
  const items=[];
  function add(at,lane,kind,label=""){items.push({at,lane,kind,label,done:at<t})}
  [[2,0],[4,-1],[6,0],[8,1],[10,0],[12,-1],[31,0],[40,1]].forEach(([at,l])=>add(at,l,"bread"));
  [[3,-1],[5,0],[7,1],[9,0],[11,-1],[27,0],[45,1]].forEach(([at,l])=>add(at,l,"ring"));
  [[2,1,"tree"],[4,0,"mast"],[6,-1,"chimney"],[8,0,"tree"],[10,1,"mast"],[12,0,"chimney"]].forEach(v=>add(...v));
  targets.forEach((v,i)=>add(15+i*1.65,[0,-1,0,1,0,-1,0][i],"target",v));
  [[28.7,1],[30.4,-1]].forEach(([at,l])=>add(at,l,"wind"));
  [[32.6,0],[33.9,-1],[35.3,1]].forEach(([at,l])=>add(at,l,"bolt"));
  [[37,0],[38.6,-1],[40,0]].forEach(([at,l])=>add(at,l,fire?"fire":"wave"));
  [[41.8,1],[43,0],[44.2,-1],[44.2,0]].forEach(([at,l])=>add(at,l,"jet"));
  return {t,fire,items,hp:3,lane:0,x:0,safe:0,bread:0,rings:0,hits:0,dean:false,shots:[],next:0,msg:"",until:0};
 }
 function drop(s){
  if(phase(s.t)!==1||s.t<s.next)return;
  s.shots.push({lane:s.lane,at:s.t+fall});s.next=s.t+.7;
 }
 function step(s,dt,tone){
  const say=(msg,hz)=>{s.msg=msg;s.until=s.t+.85;tone(hz,.14)};
  s.t+=dt;s.x+=clamp((s.lane-s.x)/(dt*5))*dt*5;
  for(const shot of s.shots){
   if(shot.done||shot.at>s.t)continue;
   shot.done=true;
   const hit=s.items.find(a=>!a.done&&a.kind==="target"&&a.lane===shot.lane&&Math.abs(a.at-shot.at)<.36);
   if(hit){hit.done=true;s.hits++;if(hit.label==="DZIEKAN")s.dean=true;say(hit.label==="DZIEKAN"?"DZIEKAN TRAFIONY!":"CELNY ZRZUT!",880)}
   else say("PUDŁO",170);
  }
  s.shots=s.shots.filter(a=>a.at+.24>s.t);
  for(const a of s.items){
   if(a.done||a.at>s.t||a.kind==="target")continue;
   a.done=true;
   if(a.kind==="wind"){s.lane=clamp(s.lane+a.lane);say("PODMUCH!",210);continue}
   if(Math.abs(a.lane-s.x)>.49)continue;
   if(a.kind==="bread"){s.bread++;say("CHLEB +1",740)}
   else if(a.kind==="ring"){s.rings++;say("OBRĘCZ +1",980)}
   else if(s.t>=s.safe){s.safe=s.t+1.15;s.hp--;say("−1 ♥",95);if(!s.hp)return "glass"}
  }
  if(s.t>=54)return "flock";
 }
 function paint(c,s,poster){
  const t=s.t,p=phase(t),ink="#102744",cream="#fff6da",yellow="#ffcf48",red="#ed4350";
  const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
  const oval=(x,y,w,h,color,stroke=false)=>{
   c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);
   if(stroke){c.strokeStyle=color;c.lineWidth=5;c.stroke()}else{c.fillStyle=color;c.fill()}
  };
  const path=(color,...v)=>{c.fillStyle=color;c.beginPath();for(let i=0;i<v.length;i+=2)c.lineTo(v[i],v[i+1]);c.fill()};
  const txt=(v,x,y,size,color=cream)=>{c.fillStyle=color;c.textAlign="center";c.font="900 "+size+"px system-ui";c.fillText(v,x,y)};
  const lane=(n,y)=>320+n*(82+.195*y);
  function bird(x,y,size){
   c.save();c.translate(x,y);c.scale(size,size);c.rotate((s.lane-s.x)*.24);
   for(const k of [-1,1]){
    c.save();c.scale(k,1);c.rotate(Math.sin(t*13)*.45);
    path(ink,3,-7,31,-15,54,-8,26,19,6,16);
    for(let i=0;i<5;i++)path(i===2?ink:"#adc6ce",7,-5,52-i*6,-9+i*6,39-i*6,-8+i*6,8,13);
    c.restore()
   }
   path(ink,-6,9,-14,31,14,31,6,9);oval(0,2,14,24,ink);oval(0,5,11,18,"#90adbb");
   oval(0,-9,12,12,"#2aa293");oval(0,-17,11,11,"#33465d");path(yellow,-5,-24,0,-34,5,-24);
   for(const n of [-7,7])oval(n,-19,2,2,yellow);
   c.restore()
  }
  function car(x,y,col){
   oval(x+3,y+6,21,32,"#08273866");box(x-17,y-28,34,56,col);box(x-14,y-17,28,30,ink);box(x-13,y-8,26,14,col);
   for(let dx of [-13,7])box(x+dx,y-26,6,5,cream);
  }
  if(p===3){
   const sky=c.createLinearGradient(0,0,0,480);sky.addColorStop(0,"#29367d");sky.addColorStop(1,"#ffaa61");box(0,0,640,480,sky);
   c.save();c.translate(320,182);c.rotate(t*.2);
   for(let i=0;i<26;i++){c.rotate(Math.PI/13);path("#fff6a526",0,0,-24,-490,22,-490)}
   c.restore();
   for(let i=0;i<22;i++)oval((i*147)%700-30,310+(i*79+t*50)%235,96,39,"#fff9e579");
   const r=90+Math.min(1,t-46)*28;
   oval(320,174,r+7,r+7,yellow);c.save();oval(320,174,r,r,cream);c.clip();
   if(poster.naturalWidth)c.drawImage(poster,poster.naturalWidth*.12,0,poster.naturalWidth*.5,poster.naturalWidth*.5,320-r,174-r,r*2,r*2);
   c.restore();
   if(t>49&&t<52.2){
    box(87,113,466,154,"#0b3836f5");
    for(let i=0;i<5;i++){
     c.beginPath();c.moveTo(98,132+28*i);
     for(let j=0;j<57;j++)c.lineTo(98+8*j,132+i*28+10*Math.sin(j*1.5+i));
     c.strokeStyle=i%2?yellow:cream;c.lineWidth=2;c.stroke();
    }
    txt("R₁ ∥ R₂ ∥ R₃  →  ∞ ?",320,200,30);
   }
   const landing=Math.min(1,Math.max(0,(t-52.25)/1.3));
   bird(320+Math.sin(t*2)*58*(1-landing)+90*landing,335-90*landing,1.05-.46*landing);
   box(0,395,640,85,ink);
   txt(t<49?"„Teraz już państwo widzą?”":t<52.2?"R₁ + R₂ = …":"„Bo ja nie.”",320,445,29);
   return
  }
  box(0,0,640,480,"#79b78b");
  // Three approach lanes over a stylised campus.
  path("#c6d1bc",156,0,484,0,636,480,4,480);
  path("#70838b",184,0,456,0,607,480,33,480);
  for(let n of [-.5,.5])for(let i=0;i<10;i++){let y=(i*55+t*145)%550-30;box(lane(n,y),y,4,26,"#e2efe299")}
  for(let side of [-1,1]){
   for(let i=0;i<4;i++){
    const y=(i*198+t*103+(side>0?99:0))%792-165,x=lane(side*1.83,y);
    const park=lane(side*1.83,y+99);
    box(park-62,y+76,124,46,"#546c73");
    for(let n=-2;n<=2;n++)box(park+29*n,y+78,2,42,"#c4cbb6");
    for(let n of [-1.5,.5,1.5]){
     c.save();c.translate(park+n*29,y+99);c.scale(.6,.6);car(0,0,n===.5?red:cream);c.restore();
    }
    c.save();c.translate(x,y);c.scale(.75+y*.00065,.75+y*.00065);
    box(-60,-32,145,124,"#14393755");box(-72,-40,144,106,"#ac6849");
    for(let j=0;j<7;j++)box(-65+20*j,35,13,22,"#234150");
    box(-76,-63,152,90,"#f1dfbd");box(-70,-57,140,77,"#d4c3a9");box(-53,-38,106,38,ink);
    txt(i%2?"WE • PB":"PB",-1,-10,23);c.restore();
   }
  }
  for(const a of s.items){
   let left=a.at-t;
   if(a.done||left>2.55||left<-.38)continue;
   if(a.kind==="wind"){
    if(left<1.6){
     txt(a.lane>0?"➜  ➜  ➜":"⬅  ⬅  ⬅",320,200,39);
     c.save();c.translate(a.lane>0?74:566,214);c.rotate(t*7);
     for(let i=0;i<3;i++){c.rotate(2*Math.PI/3);path(cream,0,0,-9,-18,0,-63,6,-20)}
     oval(0,0,8,8,red);c.restore()
    }
    continue
   }
   const y=355-left*147,x=lane(a.lane,y),r=.62+y*.0012;
   c.save();c.translate(x,y);c.scale(r,r);
   if(a.kind==="target"){
    oval(0,0,46,46,"#ad1c3ba6");oval(0,0,46,46,yellow,true);
    if(a.label==="RAPORT"){box(-18,-24,36,48,cream);for(let i=-16;i<22;i+=8)box(-12,i,24,3,ink)}
    else if(a.label==="STUDENT"){oval(0,0,22,14,ink);oval(0,-10,13,13,"#ffbf90");box(-14,0,28,17,red)}
    else car(0,0,a.label==="DZIEKAN"?yellow:cream);
    box(-58,-69,116,26,ink);txt(a.label,0,-49,19)
   }else if(a.kind==="bread"){
    oval(0,0,28,28,ink);box(-16,-9,32,28,"#ee962f");oval(0,-9,20,13,"#ee962f");box(-12,-7,24,22,cream);oval(0,-8,15,9,cream)
   }else if(a.kind==="ring"){oval(0,0,47,30,ink,true);oval(0,0,45,28,yellow,true)}
   else{
    oval(0,0,33,33,"#9f1236ae");oval(0,0,33,33,"#ff6262",true);
    if(a.kind==="tree"){box(-5,-15,10,37,ink);for(let i=0;i<3;i++)path(i%2?"#1b654e":"#124536",-25,11-14*i,0,-22-14*i,25,11-14*i)}
    if(a.kind==="chimney"||a.kind==="mast"){for(let i=0;i<6;i++)box(-9,18-i*12,18,12,i%2?red:cream);if(a.kind==="mast")oval(0,-55,9,9,red)}
    if(a.kind==="bolt")path(yellow,-5,-45,16,-45,0,-8,21,-8,-16,35,-4,4,-21,4);
    if(a.kind==="wave"||a.kind==="fire")txt(a.kind==="fire"?"🔥":"🌊",0,16,50);
    if(a.kind==="jet"){path(cream,0,36,-9,7,-46,-8,-9,-9,-7,-37,7,-37,9,-9,46,-8,9,7);box(-4,-9,8,23,ink)}
   }
   c.restore()
  }
  if(p===1){
   const y=355-fall*147,x=lane(s.lane,y);
   oval(x,y,39,39,s.next>t?ink:"#7dffbc",true);
   for(const dx of [-51,27])box(x+dx,y-2,24,4,cream);
   for(const a of s.shots){
    const u=Math.max(0,(a.at-t)/fall),xx=lane(a.lane,355);
    oval(xx,355-Math.sin(u*Math.PI)*29,11+u*6,10+u*6,"#633519");oval(xx-3,350-Math.sin(u*Math.PI)*29,5,4,cream)
   }
  }
  const bx=lane(s.x,355);
  oval(bx,384,44,12,"#071d3855");
  c.globalAlpha=s.safe>t?.48:1;bird(bx,355,1);c.globalAlpha=1;
  box(0,0,640,72,ink);
  txt("0"+(p+1)+" / "+names[p].toUpperCase(),187,29,20);
  txt("♥".repeat(s.hp)+"♡".repeat(3-s.hp),454,30,26,"#ff7685");txt(Math.ceil(54-t)+" s",580,29,22);
  txt("Chleb "+s.bread+"/8     •     Obręcze "+s.rings+"/7     •     Cele "+s.hits+"/7",320,59,19,yellow);
  box(0,72,t/54*640,4,yellow);
  if(t<s.until){box(160,88,320,36,ink);txt(s.msg,320,114,20,yellow)}
  box(0,421,640,59,ink);
  const hint=p===0?(t<6?"Omijaj czerwone pola!":"Zaręba: „Szerzej, proszę państwa!”"):p===1?"Cel w zielonym kółku? Zrzuć!":t<31?"Skibko • boczny podmuch":t<36?"Askirka • wyładowania":t<41?"Gagan • "+(s.fire?"silniki cieplne":"fala wody"):"Łukaszewicz • eskadra SOLIDWORKS";
  txt(hint,320,458,22)
 }
 function play(session,user,fire=false){
  const demo=!session;
  return new Promise(resolve=>{
   const d=document.createElement("dialog");if(!d.showModal)return resolve();
   d.className="flyDialog";d.setAttribute("aria-label","Z lotu ptaka");
   d.innerHTML='<header><b>PB　/　LOT 018</b><button class="flySound">Dźwięk ✓</button><button class="flyQuit">Pomiń ✕</button></header><section></section>';
   document.body.append(d);d.showModal();
   const q=v=>d.querySelector(v),area=q("section"),poster=new Image();poster.src=art;
   let frame,clock,s,audio,paused=false,active=false,mute=false,beat=0,note=0;
   function sound(hz,len=.11,volume=.047){
    if(!audio||mute)return;
    const o=audio.createOscillator(),g=audio.createGain(),now=audio.currentTime;
    o.frequency.value=hz;o.type="triangle";o.connect(g);g.connect(audio.destination);
    g.gain.setValueAtTime(volume,now);g.gain.exponentialRampToValueAtTime(.0001,now+len);o.start();o.stop(now+len)
   }
   function unlock(){try{audio??=new AudioContext();audio.resume()}catch{}}
   function clear(){active=false;cancelAnimationFrame(frame);clearTimeout(clock)}
   function pause(){paused=!paused;q(".flyPause").textContent=paused?"▶ Wznów":"Ⅱ Pauza"}
   const hide=()=>{if(document.hidden&&active&&!paused)pause()};
   document.addEventListener("visibilitychange",hide);
   d.onclose=()=>{clear();document.removeEventListener("visibilitychange",hide);audio?.close();d.remove();resolve()};
   q(".flyQuit").onclick=()=>d.close();
   q(".flySound").onclick=e=>{mute=!mute;e.target.textContent=mute?"Dźwięk ×":"Dźwięk ✓"};
   function end(type){
    clear();
    const win=type==="flock";
    let awards=[];
    if(!demo){
     put(run(session),type);
     let got=get(key(user));
     [win,s.bread===8,s.hits>=5,s.dean,win&&s.hp===3,!win].forEach((ok,i)=>{
      if(ok&&!got.includes(i)){got+=i;awards.push(medals[i][0])}
     });put(key(user),got);
    }
    sound(win?880:84,.55);
    area.innerHTML='<div class="flyEnd"><div class="flyPortrait"><img src="'+avatar+'" alt="Zaręba"></div><div><small>BEST　/　'+(win?"Władca przestworzy":"Twarde lądowanie")+'</small><h2>'+(win?"Ptasia transcendencja":"Windows Defender")+'</h2><p>'+(win?"„No i teraz wszystko jest jasne.”":"„Niestety, zabrakło szerszej perspektywy.”")+'</p><p class="flyStats"></p><button class="flyShow">▶ Pokaż moc</button> <button class="flyBack">'+(demo?"Do podglądu":"Do gry")+'</button></div></div>';
    if(s)q(".flyStats").textContent="Chleb "+s.bread+"/8 · Obręcze "+s.rings+"/7 · Cele "+s.hits+"/7"+awards.map(x=>" 🏅 "+x).join("");
    q(".flyShow").onclick=()=>{q(".pbFlyFx")?.remove();q(".flyPortrait").append(power(type))};
    q(".flyShow").click();q(".flyBack").onclick=()=>demo?menu():d.close();q(".flyBack").focus()
   }
   function command(k){
    if(!active)return;
    if(k==="p")return pause();
    if(paused||s.t>=46)return;
    if(k===" ")drop(s);else s.lane=clamp(s.lane+k)
   }
   d.onkeydown=e=>{
    if(!active)return;
    const k=({ArrowLeft:-1,ArrowRight:1,KeyA:-1,KeyD:1,KeyP:"p",Space:" "})[e.code];
    if(k!==undefined){e.preventDefault();if(!e.repeat)command(k)}
   };
   function start(from=0){
    clear();unlock();active=true;paused=false;s=init(from,fire);beat=from;
    area.innerHTML='<canvas width="640" height="480" aria-label="Lot nad kampusem"></canvas><div class="flyKeys"><button aria-label="Lewo">◀</button><button class="flyDrop">Zrzut</button><button aria-label="Prawo">▶</button><button class="flyPause">Ⅱ Pauza</button></div>';
    const ctx=q("canvas").getContext("2d"),btn=q(".flyDrop");
    d.querySelectorAll(".flyKeys button").forEach((b,i)=>b.onclick=()=>command([-1," ",1,"p"][i]));
    let prev=performance.now();
    function loop(now){
     let dt=Math.min(.18,(now-prev)/1000);prev=now;
     if(!paused){
      while(dt>0){
       const part=Math.min(dt,1/90),result=step(s,part,sound);
       if(result){
        if(result==="flock")return end(result);
        active=false;sound(74,.4);
        area.innerHTML='<div class="flyImpact"><span>🐦</span><img alt="" src="./powers/shattered.svg"><b>WYDZIAŁ ELEKTRYCZNY • PB</b></div>';
        clock=setTimeout(()=>end(result),1650);return;
       }
       dt-=part
      }
      if(s.t>=beat){const seq=s.t>=46?[392,494,587,784]:[196,294,392,330,247,370,494,294];sound(seq[note++%seq.length],.38,.035);beat=s.t+(s.t>=46?.49:s.t>=26?.23:.33)}
      btn.disabled=phase(s.t)!==1||s.next>s.t;
      paint(ctx,s,poster)
     }
     frame=requestAnimationFrame(loop)
    }
    loop(prev)
   }
   function launch(){
    unlock();sound(1120,.18);
    area.innerHTML='<div class="flyBrief"><span>🐦</span><p>„Proszę państwa, spójrzmy na to zagadnienie z lotu ptaka.”</p><button>Start ▶</button></div>';
    q(".flyBrief button").onclick=()=>start();clock=setTimeout(()=>start(),3400)
   }
   function menu(){
    s=null;
    area.innerHTML='<div class="flyIntro"><div><small>WYDZIAŁ ELEKTRYCZNY　•　54 s</small><h2>Z lotu <br>ptaka</h2><p>Leć strzałkami ← →. Zbieraj chleb i obręcze. Omijaj czerwone pola.</p><p>Podczas nalotu naciśnij spację lub Zrzut, gdy cel wejdzie w zielone kółko.</p><button class="flyGo">▶ Rozpocznij lot</button></div></div>'+(demo?'<footer>Podgląd bez zapisu <button>Nalot</button><button>Obrona</button><button>Finał</button><button>Wygrana</button><button>Szyba</button><label><input type="checkbox"> Ognisty Gagan</label></footer>':"");
    q(".flyGo").onclick=launch;q(".flyGo").focus();
    if(demo){
     q("input").checked=fire;q("input").onchange=e=>fire=e.target.checked;
     d.querySelectorAll("footer button").forEach((b,i)=>b.onclick=()=>i<3?start([13,26,46][i]):end(i===3?"flock":"glass"))
    }
   }
   menu()
  })
 }
 if(new URLSearchParams(location.search).has("lot")&&!document.querySelector("dialog[open]"))play();
 return {play,power,collection,form:s=>get(run(s))};
})();
