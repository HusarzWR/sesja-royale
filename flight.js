// Z lotu ptaka — local cosmetic encounter, independent of votes.
window.Flight=(()=>{
 const art="./assets/zieba.webp",avatar=window.SR_PORTRAITS[18];
 const local=new Map(),run=s=>"sr.fly.run."+(s.runId??s.missionId),key=u=>"sr.fly.badges."+JSON.stringify(u||null);
 function get(k){try{return local.get(k)??localStorage.getItem(k)??""}catch{return local.get(k)||""}}
 function put(k,v){local.set(k,v);try{localStorage.setItem(k,v)}catch{}}
 const medals=[["Z lotu ptaka","Doleć ponad chmury"],["Chleb powszedni","Zbierz 8 kromek"],["Nalot dywanowy","Traf 5 celów"],["Zemsta studenta","Traf auto dziekana"],["Top Gołąb","Doleć bez obrażeń"],["Windows Defender","Rozbij się o szybę"],["Cisza na farmie","Pokonaj Skibkę"],["Poza polem","Pokonaj Askirkę"],["Bilans zamknięty","Pokonaj Gagana"],["As przestworzy","Pokonaj Łukaszewicza"],["Doktor rehabilitowany","Ukończ bez utraty serca"]];
 function collection(u){
  const got=get(key(u)),box=document.createElement("details");
  box.className="azCollection";
  box.innerHTML="<summary>🪶 Z lotu ptaka · "+got.length+"/11</summary>"+medals.map(([name,goal],i)=>"<p>"+(got.includes(i.toString(16))?"🏅 ":"◇ ")+name+"<small>"+goal+"</small></p>").join("")+"<small>Na tym urządzeniu · poza rankingiem</small>";
  return box;
 }
 function power(type){
  const fx=document.createElement("div");
  fx.className="pbFlyFx "+type;fx.setAttribute("aria-hidden","true");
  fx.innerHTML=(type==="glass"?'<strong>🐦</strong><img alt="" src="./powers/shattered.svg">':"")+Array.from({length:8},(_,i)=>'<i style="left:'+(i*11)+'%;--lag:'+((i*3)%8*.075)+'s">'+(type==="glass"?"🪶":"🕊️")+"</i>").join("")+"<b>"+(type==="glass"?"TWARDE LĄDOWANIE":"WŁADCA PRZESTWORZY")+"</b>";
  return fx;
 }
 const P=window.Pigeon;
 function play(session,user,fire=false,absolute=false,replay=false){
  const demo=!session&&!replay;
  return new Promise(resolve=>{
   const d=document.createElement("dialog");if(!d.showModal)return resolve();
   d.className="flyDialog";d.setAttribute("aria-label","Z lotu ptaka");
   d.innerHTML='<header><b>PB　/　LOT 018</b><button class="flySound">Dźwięk ✓</button><button class="flyQuit">Zamknij ✕</button></header><section></section>';
   document.body.append(d);d.showModal();
   const q=v=>d.querySelector(v),area=q("section"),images={};
   for(const [id,url] of Object.entries({1:window.SR_PORTRAITS[1],5:window.SR_PORTRAITS[5],9:window.SR_PORTRAITS[9],14:window.SR_PORTRAITS[14],absolute:"./assets/characters/askirka-zero.webp",fire:"./assets/characters/gagan-butrym.webp",art})){
    images[id]=new Image();images[id].src=url;
   }
   let frame,clock,s,audio,paused=false,active=false,mute=false,beat=0,note=0,preview=false,ctx;
   const keys=new Set(),holds=new Map(),k={point:null,dx:0,dy:0};
   function reset(){keys.clear();holds.clear();k.point=null;k.dx=k.dy=0}
   function sound(hz,len=.11,volume=.05){
    if(!audio||mute)return;
    const o=audio.createOscillator(),g=audio.createGain(),now=audio.currentTime;
    o.frequency.value=hz;o.type="triangle";o.connect(g);g.connect(audio.destination);
    g.gain.setValueAtTime(volume,now);g.gain.exponentialRampToValueAtTime(.0001,now+len);o.start();o.stop(now+len)
   }
   function unlock(){try{audio??=new AudioContext();audio.resume()}catch{}}
   function clear(){active=false;cancelAnimationFrame(frame);clearTimeout(clock);reset()}
   function pause(){paused=!paused;reset();q(".flyPause").textContent=paused?"▶ Wznów":"Ⅱ Pauza"}
   const hide=()=>{if(document.hidden&&active&&!paused)pause()};
   document.addEventListener("visibilitychange",hide);window.addEventListener("blur",reset);
   d.onclose=()=>{clear();window.removeEventListener("keydown",keydown,true);window.removeEventListener("keyup",keyup,true);document.removeEventListener("visibilitychange",hide);window.removeEventListener("blur",reset);audio?.close();d.remove();resolve()};
   q(".flyQuit").onclick=()=>d.close();
   q(".flySound").onclick=e=>{mute=!mute;e.target.textContent=mute?"Dźwięk ×":"Dźwięk ✓"};
   function end(type){
    clear();
    const win=type==="flock",perfect=win&&!s.damage&&!preview;
    let awards=[];
    if(!demo){
     if(session)put(run(session),type);
     let got=get(key(user));
     [win,s.bread===8,s.hits>=5,s.dean,perfect,!win,...P.bosses.map((_,i)=>s.won.includes(i)),perfect].forEach((ok,i)=>{
      const code=i.toString(16);
      if(ok&&!got.includes(code)){got+=code;awards.push(medals[i][0])}
     });put(key(user),got);
    }
    sound(win?880:84,.55);
    area.innerHTML='<div class="flyEnd"><div class="flyPortrait"><img src="'+avatar+'" alt="Zaręba"></div><div><small>BEST　/　'+(win?"Władca przestworzy":"Twarde lądowanie")+'</small><h2>'+(perfect?"Doktor rehabilitowany":win?"Ptasia transcendencja":"Windows Defender")+'</h2><p>'+(perfect?"„Widzi pan więcej niż pozostali. Może pan prowadzić następne zajęcia.”":win?"„No i teraz wszystko jest jasne.”":"„Niestety, zabrakło szerszej perspektywy.”")+'</p><p class="flyStats"></p><button class="flyShow">▶ Pokaż moc</button> <button class="flyBack">'+(session?"Do gry":demo?"Do podglądu":"Zagraj ponownie")+'</button></div></div>';
    if(perfect)q(".flyPortrait").innerHTML='<div class="flyProf"><div>🐦</div><b>⚯</b><span>👕 📏</span><em>PB • DR GOŁĄB</em></div>';
    q(".flyStats").textContent="Chleb "+s.bread+"/8 · Obręcze "+s.rings+"/8 · Cele "+s.hits+"/8 · Bossowie "+s.won.length+"/3"+awards.map(x=>" 🏅 "+x).join("");
    q(".flyShow").onclick=()=>{q(".pbFlyFx")?.remove();q(".flyPortrait").append(power(type))};
    if(!perfect)q(".flyShow").click();q(".flyBack").onclick=()=>session?d.close():menu();q(".flyBack").focus()
   }
   function upgrade(){
    clear();sound(988,.36);
    area.innerHTML='<div class="flyDraft"><small>ZWYCIĘSTWO　•　'+P.info(s)[1]+'　•　♥ '+s.hp+'/'+s.max+'</small><h2>Wybierz ulepszenie</h2><p>'+(s.id===3?"5 — ОТЛИЧНО":s.id===0?"Turbiny zatrzymane.":"Przestrzeń wolna.")+' Następny etap: '+(s.round<2?P.bosses[s.order[s.round+1]][1]:"Stratosfera")+'</p><div></div></div>';
    for(const n of P.choices(s)){
     const [icon,title,desc]=P.cards[n],b=document.createElement("button");
     b.innerHTML="<span>"+icon+"</span><b>"+title+"</b>"+desc;
     b.onclick=()=>{P.upgrade(s,n);s.round++;scene(s.round<3?"versus":"space")};
     q(".flyDraft div").append(b)
    }
    q(".flyDraft button").focus()
   }
   const aliases={ArrowLeft:"l",KeyA:"l",ArrowRight:"r",KeyD:"r",ArrowUp:"u",KeyW:"u",ArrowDown:"d",KeyS:"d",Space:"act",KeyP:"pause"};
   function action(){
    if(!active||paused)return;
    if(["intro","alarm","versus"].includes(s.scene))return scene({intro:"fly",alarm:"versus",versus:"boss"}[s.scene]);
    P.act(s,sound)
   }
   const keydown=e=>{
    if(!active||!d.open)return;
    const key=aliases[e.code];if(!key)return;e.preventDefault();if(e.repeat)return;
    if(key==="pause")pause();else if(key==="act")action();else if(!paused){keys.add(key);k.point=null}
   };
   const keyup=e=>keys.delete(aliases[e.code]);
   window.addEventListener("keydown",keydown,true);
   window.addEventListener("keyup",keyup,true);
   function transition(to){
    if(to==="glass"){
     clear();sound(74,.4);
     area.innerHTML='<div class="flyImpact"><span>🐦</span><img alt="" src="./powers/shattered.svg"><b>WYDZIAŁ ELEKTRYCZNY • PB</b></div>';
     clock=setTimeout(()=>end(to),1650);return
    }
    if(to==="flock")return end(to);
    if(to==="upgrade"){
     if(preview&&demo){clear();area.innerHTML='<div class="flyBrief"><p>Pokonano • '+P.info(s)[1]+'</p><button>Do podglądu</button></div>';q(".flyBrief button").onclick=menu;return}
     return upgrade()
    }
    scene(to)
   }
   function scene(name){
    clear();unlock();active=true;paused=false;beat=0;
    if(name==="versus")s.id=s.order[s.round];
    P.enter(s,name);
    const label={fly:"↑ Machaj",raid:"Zrzut",space:"Strzał",boss:"Salwa",final:"Atak"}[name]||"Pomiń scenę";
    const sides=["raid","boss","space","final"].includes(name);
    area.innerHTML='<canvas width="720" height="480" aria-label="Lot nad kampusem"></canvas><div class="flyKeys">'+(sides?'<button data-go="l" aria-label="Lewo">◀</button>':"")+'<button class="flyDrop">'+label+'</button>'+(sides?'<button data-go="r" aria-label="Prawo">▶</button>':"")+'<button class="flyPause">Ⅱ Pauza</button></div>';
    const canvas=q("canvas");canvas.tabIndex=-1;canvas.focus({preventScroll:true});ctx=canvas.getContext("2d");
    q(".flyPause").onclick=pause;
    q(".flyDrop").onpointerdown=e=>{if(e.button===0)action()};
    q(".flyDrop").onclick=e=>{if(!e.detail)action()};
    d.querySelectorAll("[data-go]").forEach(b=>{
     b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);k.point=null;holds.set(e.pointerId,b.dataset.go)};
     b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>holds.delete(e.pointerId)
    });
    function point(e){
     const r=canvas.getBoundingClientRect(),scale=Math.min(r.width/720,r.height/480);
     k.point={x:360+(e.clientX-r.left-r.width/2)/scale,y:240+(e.clientY-r.top-r.height/2)/scale}
    }
    canvas.onpointerdown=e=>{
     if(paused)return;
     if(!sides)return action();
     canvas.setPointerCapture(e.pointerId);point(e)
    };
    canvas.onpointermove=e=>{if(!paused&&sides&&canvas.hasPointerCapture(e.pointerId))point(e)};
    canvas.onlostpointercapture=()=>{if(name!=="raid")k.point=null};
    let prev=performance.now();
    function loop(now){
     let dt=Math.min(.18,(now-prev)/1000);prev=now;
     if(!paused){
      const on=n=>Number(keys.has(n)||[...holds.values()].includes(n));
      k.dx=on("r")-on("l");k.dy=on("d")-on("u");
      while(dt>0){
       const part=Math.min(dt,1/90),result=P.step(s,part,k,sound);
       if(result)return transition(result);
       dt-=part
      }
      if(s.t>=beat){
       const tracks=[[196,294,392,330],[147,220,165,196],[130,195,260,390],[123,185,246,131],[110,147,165,220],[98,196,147,123],[392,494,587,784]];
       const seq=tracks[name==="boss"?s.id+2:name==="raid"?1:["final","space"].includes(name)?6:0];
       sound(name==="alarm"?note++%2?370:554:seq[note++%4],.28,.034);beat=s.t+(name==="boss"?.22+.025*s.id:.37)
      }
      window.drawPigeon(ctx,s,images);
      const btn=q(".flyDrop");
      if(name==="boss")btn.textContent=s.lock>0?s.lock.toFixed(1)+" s":"Salwa";
      if(name==="final"&&s.t>=12)btn.disabled=true;
     }
     frame=requestAnimationFrame(loop)
    }
    loop(prev)
   }
   function start(name,id){
    s=P.init(fire,absolute);preview=name!=="intro";
    if(id!==undefined)s.order=[id,...s.order.filter(n=>n!==id)].slice(0,3);
    scene(name)
   }
   function menu(){
    clear();s=null;
    area.innerHTML='<div class="flyIntro"><div><small>THE PIGEON INCIDENT　/　2.0</small><h2>Z lotu <br>ptaka</h2><p>Machaj spacją lub dotykiem. Podczas nalotu przeciągaj celownik lub używaj strzałek. Spacja wykonuje zrzut.</p><p>Pokonaj 3 losowych bossów, ulepsz gołębia i dotrzyj do Zaręby.</p><button class="flyGo">▶ Rozpocznij lot</button></div></div>'+(demo?'<footer>Podgląd bez zapisu <button>Nalot</button><button>Skibko</button><button>Askirka</button><button>Gagan</button><button>Łukaszewicz</button><button>Orbita</button><button>Finał</button><button>Wygrana</button><button>Szyba</button><button>Sekret</button><label><input type="checkbox" class="fire"> Ognisty Gagan</label><label><input type="checkbox" class="abs"> Absolute Askirka</label></footer>':"");
    q(".flyGo").onclick=()=>start("intro");q(".flyGo").focus();
    if(demo){
     q(".fire").checked=fire;q(".fire").onchange=e=>fire=e.target.checked;
     q(".abs").checked=absolute;q(".abs").onchange=e=>absolute=e.target.checked;
     d.querySelectorAll("footer button").forEach((b,i)=>b.onclick=()=>{
      if(i===0)return start("raid");
      if(i<=4)return start("versus",i-1);
      if(i<=6)return start(i===5?"space":"final");
      s=P.init();preview=i!==9;end(i===8?"glass":"flock")
     })
    }
   }
   menu()
  })
 }
 if(new URLSearchParams(location.search).has("lot")&&!document.querySelector("dialog[open]"))play();
 return {play,power,collection,form:s=>get(run(s))};
})();
