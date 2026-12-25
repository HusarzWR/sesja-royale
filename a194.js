// A-194: no network requests and no writes to ballot data.
window.A194=(()=>{
 const names=["Stabilizacja parametrów","Odłączanie przewodów","Pułapka magnetyczna","Egzamin awaryjny","Awaryjny stop"];
 const badges=[["Operator roku","Wygraj minigrę"],["Białoruska ruletka","Przegraj minigrę"],["Nadgorliwy","Ukończ trzy etapy w mniej niż 15 sekund gry"],["Nic nie zrobiłem","Poczekaj bez ruchu do końca czasu"]];
 const key=user=>"sr.release2.a194."+JSON.stringify(user||null);
 function owned(user){
  try{const a=JSON.parse(localStorage.getItem(key(user)));return Array.isArray(a)?a:[]}catch{return []}
 }
 function award(win,time,acted,user){
  const gained=win?(time<15000?[0,2]:[0]):(acted?[1]:[1,3]);
  const old=owned(user);
  try{localStorage.setItem(key(user),JSON.stringify([...new Set([...old,...gained])]))}catch{return "Brak zapisu lokalnego"}
  return gained.filter(i=>!old.includes(i)).map(i=>badges[i][0]).join(" · ");
 }
 function collection(user){
  const ids=owned(user),box=document.createElement("details");
  box.className="azCollection";
  box.innerHTML='<summary>☢ Odznaki A-194 · '+ids.length+'/4</summary>'+badges.map(([title,hint],i)=>'<p>'+(ids.includes(i)?"🏅 ":"◇ ")+title+'<small>'+hint+'</small></p>').join("")+'<small>Zapis na tym urządzeniu · poza rankingiem</small>';
  return box;
 }
 function shuffle(list){
  for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}
  return list;
 }
 async function game(index,{demo=false,user=null}={}){
  let elapsed=0,acted=false;
  for(let stage=1;stage<=3;stage++){
   const result=await round(index,stage);
   if(!result)return null;
   elapsed+=result.time;
   acted=acted||result.acted;
   if(!result.win||stage===3){
    return {win:result.win,stage,earned:demo?"":award(result.win,elapsed,acted,user)};
   }
  }
 }
 function round(index,stage){
  return new Promise(resolve=>{
   const d=document.createElement("dialog");
   if(!d.showModal)return resolve(null);
   d.className="azConsole";
   d.setAttribute("aria-label",names[index]);
   d.innerHTML=`<div class="azPlate"><header>☢ A-194　 /　 ETAP ${stage} Z 3<button class="azSkip">Pomiń ✕</button></header>
   <div class="azReadout"><h2>${names[index]}</h2><output>18.0</output></div><progress max="18000" value="18000"></progress>
   <div class="azStages" aria-hidden="true">${[1,2,3].map(n=>n<stage?"<b>✓</b>":n===stage?"<strong>"+n+"</strong>":"<span>"+n+"</span>").join("")}</div><p class="azTask"></p><div class="azZone"></div><footer role="status"></footer></div>`;
   document.body.append(d);d.showModal();
   const q=s=>d.querySelector(s),zone=q(".azZone"),task=q(".azTask"),hint=q("footer");
   const start=performance.now(),duration=18000;
   let acted=false,done=false,timer,transition,update=()=>{},result=null;
   function finish(win){
    if(done)return;
    const time=performance.now()-start;
    done=true;clearInterval(timer);
    win=win&&time<duration;
    result={win,time,acted};
    if(win&&stage<3){
     zone.inert=true;
     hint.textContent="✓ Etap "+stage+" ukończony";
     d.classList.add("azPassed");
     transition=setTimeout(()=>d.close(),850);
    }else d.close();
   }
   function action(){
    if(done)return false;
    if(performance.now()-start>=duration){finish(false);return false}
    acted=true;return true;
   }
   q(".azSkip").onclick=()=>{result=null;d.close()};
   d.oncancel=()=>{result=null};
   d.onclose=()=>{done=true;clearTimeout(transition);clearInterval(timer);d.remove();resolve(result)};
   function button(text,fn,parent=zone){
    const b=document.createElement("button");b.type="button";b.textContent=text;
    b.onclick=()=>{if(action())fn(b)};parent.append(b);return b;
   }
   function shutdown(){
    const stop=button("СТОП · PRZYTRZYMAJ 2 s",()=>{});
    stop.className="azStop";stop.disabled=true;
    let since=null;
    const begin=()=>{if(!stop.disabled&&since===null&&action())since=performance.now()};
    const release=()=>{if(since!==null&&performance.now()-since>=2000)finish(true);since=null;stop.style.setProperty("--held","0%")};
    stop.onpointerdown=e=>{if(e.button!==0)return;stop.setPointerCapture(e.pointerId);begin()};
    stop.onpointerup=release;
    stop.onpointercancel=stop.onlostpointercapture=stop.onblur=()=>{since=null;release()};
    stop.onkeydown=e=>{if([" ","Enter"].includes(e.key)){e.preventDefault();begin()}};
    stop.onkeyup=release;
    update=t=>{
     if(since===null)return;
     const held=t-since;
     stop.style.setProperty("--held",Math.min(100,held/20)+"%");
     if(held>=2000)finish(true);
    };
    return enabled=>{stop.disabled=!enabled;if(!enabled)release()};
   }
   function sequence(list,order,labels,complete){
    let pos=0;
    for(const i of list){
     const b=button(labels[i],b=>{
      if(order[pos]!==i){finish(false);return}
      b.disabled=true;b.classList.add("azCut");pos++;
      hint.textContent="Potwierdzono "+pos+" / "+order.length;
      if(pos===order.length){zone.querySelectorAll(".azPart").forEach(x=>x.disabled=true);complete()}
     });
     b.className="azPart";b.style.setProperty("--wire",["#35c7ff","#ff5e59","#eada59","#ad8cff","#71efa2","#f79e54"][i]);
    }
   }
   if(index===0){
    const margin=4-stage;
    task.textContent="Ustaw "+(stage===1?"miernik":"mierniki")+" w zielonym polu. Tolerancja ±"+margin+". "+(stage===3?"Przytrzymaj STOP przez 2 s.":"Potwierdź ustawienia.");
    const values=shuffle([-6,5,-4]),spec=[[230,"V"],[50,"Hz"],[194,"Ω"]].slice(0,stage);
    const gauges=spec.map(([goal,unit],i)=>{
     const row=document.createElement("label");
     row.innerHTML=`<span>Cel ${goal} ${unit}</span><b></b><input type="range" min="-10" max="10" value="${values[i]}" aria-label="Regulator ${unit}"><i></i><span class="azDial" aria-hidden="true"></span>`;
     zone.append(row);
     const input=row.querySelector("input");
     input.style.setProperty("--band",(margin*4.5)+"%");
     input.oninput=()=>{if(action()){values[i]=Number(input.value);refresh()}};
     const knob=row.querySelector(".azDial");
     let drag;
     knob.onpointerdown=e=>{
      e.preventDefault();
      if(!action())return;
      knob.setPointerCapture(e.pointerId);
      drag={x:e.clientX,y:e.clientY,value:values[i]};
     };
     knob.onpointermove=e=>{
      if(!drag||!knob.hasPointerCapture(e.pointerId))return;
      input.value=drag.value+Math.round((e.clientX-drag.x+drag.y-e.clientY)/5);
      input.oninput();
     };
     knob.onlostpointercapture=()=>{drag=null};
     return row;
    });
    const confirm=stage<3?button("Potwierdź ustawienia",()=>finish(true)):null;
    const enable=confirm?ok=>{confirm.disabled=!ok}:shutdown();
    function refresh(){
     let matched=0;
     gauges.forEach((g,i)=>{
      const delta=values[i],ok=Math.abs(delta)<=margin;
      g.querySelector("b").textContent=(spec[i][0]+delta)+" "+spec[i][1];
      g.querySelector("i").style.transform="rotate("+delta*5+"deg)";
      g.querySelector(".azDial").style.setProperty("--turn",values[i]*13+"deg");
      g.classList.toggle("azOK",ok);if(ok)matched++;
     });
     enable(matched===stage);
     hint.textContent=matched===stage?"✓ Parametry stabilne":"Zgodne wskazania "+matched+" / "+stage;
    }
    refresh();
   }else if(index===1){
    const pins=["A","B","C","D","E","F"],available=pins.slice(0,stage+3).map((_,i)=>i),order=shuffle([...available]).slice(0,stage+1);
    task.textContent="Przetnij kolejno "+order.map(i=>pins[i]).join(" → ")+". Błąd kończy próbę.";
    zone.classList.add("azWires");
    sequence(shuffle(available),order,pins,()=>finish(true));
    hint.textContent="ZASILANIE ASKIRKI";
   }else if(index===2){
    const total=3+stage;
    task.textContent="Złap wszystkie elektrony, zanim dotrą do jądra. Możesz też użyć Tab i Enter.";
    zone.classList.add("azField");
    const still=matchMedia("(prefers-reduced-motion: reduce)").matches;
    let caught=0;
    const particles=Array.from({length:total},(_,i)=>{
     const b=button("−",b=>{b.hidden=true;caught++;hint.textContent="Schwytano "+caught+" / "+total;if(caught===total)finish(true)});
     b.setAttribute("aria-label","Elektron "+(i+1));
     return {b,a:i*2*Math.PI/total,r:40};
    });
    update=(t,dt)=>{
     particles.forEach(({b,a},i)=>{
      if(b.hidden)return;
      const p=particles[i];p.r-=dt*(.0011+.00022*(stage-1)+.00021*caught);
      if(p.r<17)return finish(false);
      const angle=a+(still?0:(t-start)*(.00004*stage)),r=still?36:Math.max(p.r,21);
      b.style.left=(50+r*Math.cos(angle))+"%";b.style.top=(50+r*Math.sin(angle))+"%";
     });
    };
    hint.textContent="Schwytano 0 / "+total;update(start,0);
   }else if(index===3){
    const questions=[
     [["Jaka jest jednostka siły?",["Niuton","Wat","Dżul"]]],
     [["U = 12 V, R = 4 Ω. Ile wynosi I?",["3 A","8 A","48 A"]],
      ["Ile sekund trwa jeden okres przy 2 Hz?",["0,5 s","2 s","0,2 s"]]],
     [["Dwa oporniki po 6 Ω równolegle. Jaki jest opór zastępczy?",["3 Ω","12 Ω","6 Ω","36 Ω"]],
      ["Moc 20 W przez 3 s. Ile energii zużyto?",["60 J","23 J","6 J","600 J"]],
      ["Kto ustanawia prawa fizyki?",["Askirka","Isaac Newton","Albert Einstein","Ministerstwo Edukacji"]]]
    ][stage-1];
    function ask(i){
     const [text,choices]=questions[i];
     task.textContent=text;hint.textContent="Pytanie "+(i+1)+" / "+questions.length;zone.replaceChildren();
     for(const answer of shuffle([...choices]))button(answer,()=>{
      if(answer!==choices[0])finish(false);
      else if(i===questions.length-1)finish(true);else ask(i+1);
     });
    }
    ask(0);
   }else{
    const order=shuffle([0,1,2,3]).slice(0,stage+1),labels=["F1","F2","F3","F4"];
    task.textContent="Wyłącz "+order.map(i=>labels[i]).join(" → ")+(stage===1?".":stage===2?". Otwórz osłonę.":". Otwórz osłonę i przytrzymaj STOP.");
    zone.classList.add("azFuses");
    sequence([0,1,2,3],order,labels,()=>{if(stage===1)return finish(true);cover.disabled=false;hint.textContent="Blokada zdjęta. Otwórz osłonę."});
    const cover=button("⚠ Otwórz osłonę",b=>{if(stage===2)return finish(true);b.hidden=true;enable(true);hint.textContent="Przytrzymaj STOP przez 2 sekundy."});
    cover.disabled=true;cover.hidden=stage===1;
    const enable=stage===3?shutdown():null;
   }
   let previous=start;
   timer=setInterval(()=>{
    const now=performance.now(),left=duration-(now-start);
    if(left<=0)return finish(false);
    q("output").textContent=(left/1000).toFixed(1);
    q("progress").value=left;update(now,now-previous);previous=now;
   },40);
  });
 }
 return {names,collection,game,random:()=>Math.floor(Math.random()*names.length)};
})();

