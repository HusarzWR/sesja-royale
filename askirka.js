// Projekt Mińsk — fictional interludes, separate from scoring.
(() => {
 const lines=[
  ["Proszę państwa, to jest fizyka,", "a nie demokracja."],
  ["Ja nie łamię praw fizyki.", "Ja je ustanawiam."],
  ["Prawa fizyki są takie same dla wszystkich.", "Kryteria zaliczenia już nie."]
 ];
 const photo="./assets/absolute-askirka.webp",avatar="./assets/characters/askirka-zero.webp",old="./assets/characters/askirka.webp";
 const frames=[
  "",
  `<div class="aaRadar"></div><small>ПЕРЕХВАТ СИГНАЛА</small><h2>Przechwycono sygnał<br>z Mińska</h2><code>53°54′ N · 27°34′ E &nbsp; ▮▮▮▮▯</code>`,
  `<article><small>PROJEKT MIŃSK / FIKCJA</small><h2>Obiekt A-194</h2>
   <img src="${old}" alt="Askirka"><p>Białoruś<br>Fizyka eksperymentalna</p><p>Zagrożenie <b>niemierzalne</b><br>Laboratorium PB · ███</p>
   <hr><b>Poszukiwany przez prawa fizyki</b><em>СОВЕРШЕННО СЕКРЕТНО</em></article>`,
  `<div class="aaFormulas">∮ E · dA = Q / ε₀　　ΔE = Q − W　　U = IR</div>
   <div class="aaRig"><div class="aaMeter"></div><img class="aaGlitch" src="${old}" alt="Askirka"><div class="aaMeter"></div></div>
   <h2>Stabilność obiektu</h2><strong>98%</strong><p>⚠ Uruchomiono procedurę awaryjną</p>`,
  `<div class="aaAlarm">⚠<br>PROTOKÓŁ ZERO</div>
   <div class="aaCam"><img src="./assets/lab-zero.webp" alt="Zniszczone laboratorium">
    <div class="azVisitor"></div><div class="aaRec">● REC　 CAM 04 — LABORATORIUM FIZYKI<br><time></time></div>
    <div class="aaLog">${[1,2,3].map(n=>'<p>ZABEZPIECZENIE NR '+n+' <b>UTRACONE</b></p>').join("")}<p>LOKALIZACJA OBIEKTU <b>NIEZNANA</b></p></div>
   </div>
   `,
  `<img class="aaReveal" src="${photo}" alt="Absolute Askirka"><div class="aaSpeech" aria-live="polite"><p></p><b></b></div>`,
  `<img class="aaPortrait" src="${avatar}" alt="Nowy awatar"><small>FORMA ABSOLUTNA</small><h2>Absolute Askirka</h2>`,
  `<div class="aaHere">ON JUŻ TU JEST.</div>
   <div class="aaBurst"><div class="aaHole"></div>
    <div class="aaCore"><img class="aaBefore" src="${old}" alt="">
     ${Array.from({length:16},(_,i)=>'<i style="--angle:'+i*22.5+'deg"></i>').join("")}
     <img class="aaAfter" src="${avatar}" alt="Absolute Askirka"></div>
    <h2>☢ Obiekt A-194 uwolniony</h2>
   </div>`
 ];
 const lengths=[0,2300,4900,3200,4500,10300,3000,4850];
 let sound;
 function tone(phase){
  if(!window.AudioContext)return;
  try{
   sound??=new AudioContext();
   if(sound.state==="suspended")sound.resume().catch(()=>{});
   const group=sound.createGain(),base=sound.currentTime;
   group.gain.value=.12;
   group.connect(sound.destination);
   function note(offset,duration,hz,end,level,type="sine"){
    const gain=sound.createGain(),t=base+offset;
    let src;
    if(type==="noise"){
     src=sound.createBufferSource();
     const b=sound.createBuffer(1,Math.ceil(sound.sampleRate*duration),sound.sampleRate);
     const data=b.getChannelData(0);
     for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
     src.buffer=b;
    }else{
     src=sound.createOscillator();src.type=type;
     src.frequency.setValueAtTime(hz,t);src.frequency.exponentialRampToValueAtTime(end,t+duration);
    }
    gain.gain.setValueAtTime(0,t);
    gain.gain.linearRampToValueAtTime(level,t+Math.min(.04,duration/4));
    gain.gain.exponentialRampToValueAtTime(.001,t+duration);
    src.connect(gain);gain.connect(group);src.start(t);src.stop(t+duration);
   }
   const noise=(time,len,level)=>note(time,len,1,1,level,"noise");
   if(phase===1){noise(0,2.4,.48);note(.12,.34,840,840,.5);noise(1.9,.45,.5)}
   if(phase===2){noise(0,.64,.5);note(2,.38,134,39,1);noise(2,.16,.9)}
   if(phase===3){
    for(let i=0;i<38;i++)noise(3.1*Math.sqrt(i/38),.025,.9);
    for(let i=0;i<5;i++)note(i*.9,.76,390,630,.42,"triangle");
   }
   if(phase===4){
    for(let i=0;i<2;i++){
     note(i*1.6,2,260,650,.55,"triangle");
     note(i*1.6+1,1.15,650,290,.39,"triangle");
     noise(.4+i*1.6,.15,.6);
    }
    noise(4.05,.17,.9);
   }
   if(phase===7){
    note(0,1.6,130,34,1);note(0.85,3.8,100,35,1.4);
    noise(0.85,1.6,.95);note(1,3.7,165,83,.57,"triangle");
   }
   if(phase===5){
    [[55,82.4,110,164.8],[43.65,87.3,130.81,174.6],[41.2,82.4,123.47,164.8],[55,110,164.8,220]].forEach((chord,i)=>
     chord.forEach((f,j)=>note(i*2.52+j*.12,3.9,f,f*1.003,i===0 ? .37 : .2,"triangle")));
    noise(9.9,.25,.7);
   }
   if(phase===6)note(0,2.4,165,330,.52);
   return ()=>group.disconnect();
  }catch{}
 }
 function scene(phase,choice){
  return new Promise(resolve=>{
   const d=document.createElement("dialog");
   if(!d.showModal)return resolve(true);
   d.className="askirka aa"+phase;
   d.setAttribute("aria-label","Protokół Zero · "+phase);
   d.innerHTML=`<header>A-194 &nbsp; / &nbsp; ${phase<3?"PROJEKT MIŃSK":"PROTOKÓŁ ZERO"}</header><section>${frames[phase]}</section><button type="button">Pomiń ✕</button>`;
   document.body.append(d);
   d.showModal();
   const silence=tone(phase);
   const timers=[],synth=window.speechSynthesis;
   let speaking=false;
   const after=(fn,ms)=>timers.push(setTimeout(fn,ms));
   const close=()=>{if(d.open)d.close()};
   d.onclose=()=>{
    timers.forEach(clearTimeout);
    silence?.();
    if(speaking)synth.cancel();
    d.remove();resolve(!!d.returnValue);
   };
   d.querySelector("button").onclick=()=>d.close("skip");
   d.oncancel=()=>{d.returnValue="skip"};
   after(close,lengths[phase]);
   if(phase===1){
    const radio=synth?.getVoices().find(v=>/^ru/i.test(v.lang));
    if(radio&&window.SpeechSynthesisUtterance&&!synth.speaking&&!synth.pending){
     const u=new SpeechSynthesisUtterance("Перехват сигнала. Минск.");
     u.voice=radio;u.lang="ru-RU";speaking=true;synth.speak(u);
    }
   }
   if(phase===3)[76,42,23,0].forEach((value,i)=>after(()=>d.querySelector("strong").textContent=value+"%",540+i*625));
   if(phase===4){
    const time=d.querySelector("time");
    for(let i=0;i<5;i++)after(()=>time.textContent=new Date().toLocaleString("pl-PL"),i*1000);
    d.querySelectorAll(".aaLog p").forEach((p,i)=>{
     p.hidden=true;after(()=>p.hidden=false,120+i*820);
    });
   }
   if(phase===5){
    const say=(i)=>{
     const text=lines[choice][i];
     d.querySelector(i?".aaSpeech b":".aaSpeech p").textContent=text;
     const voice=synth?.getVoices().find(v=>/^pl(-|_|$)/i.test(v.lang));
     if(!voice||!window.SpeechSynthesisUtterance||(!speaking&&(synth.speaking||synth.pending)))return;
     const u=new SpeechSynthesisUtterance(text);
     u.lang="pl-PL";u.voice=voice;u.rate=.93;
     speaking=true;
     synth.speak(u);
    };
    after(()=>say(0),2250);after(()=>say(1),6070);
   }
  });
 }
 function aftermath(result,trio){
  return new Promise(resolve=>{
   const d=document.createElement("dialog");
   d.className="askirka azResult";
   d.setAttribute("aria-label","Wynik procedury");
   d.innerHTML='<section></section><button type="button">Pomiń ✕</button>';
   const panel=d.querySelector("section"),timers=[];
   const later=(ms,fn)=>timers.push(setTimeout(fn,ms));
   const close=()=>d.close("skip");
   d.querySelector("button").onclick=close;
   d.oncancel=()=>{d.returnValue="skip"};
   d.onclose=()=>{timers.forEach(clearTimeout);d.remove();resolve(!!d.returnValue)};
   document.body.append(d);d.showModal();
   const won=result?.win;
   panel.innerHTML=won?"<small>✓ PROCEDURA ZAKOŃCZONA POMYŚLNIE</small><h2>Obiekt A-194 zneutralizowany</h2>Dziękujemy za współpracę.":"<small>⚠ PROCEDURA "+(result?"NIEUDANA":"POMINIĘTA")+"</small><h2>Wzrost mocy obiektu<br>+1940%</h2>";
   if(!won)panel.classList.add("azDanger");
   if(result?.earned){
    const badge=document.createElement("p");badge.textContent="🏅 "+result.earned;panel.append(badge);
   }
   if(won)later(2200,()=>{
    panel.classList.add("azDanger");
    panel.innerHTML="<small>BŁĄD / A-194</small><h2>Zneutralizowano niewłaściwego wykładowcę.</h2>";
   });
   const at=won?4400:2600;
   later(at,()=>{
    panel.className="azFake";
    panel.inert=true;
    panel.innerHTML="<small>⚡ SESJA ROYALE / PRZYWRACANIE SYSTEMU</small><div></div>";
    const cards=trio.map(id=>{
     const card=document.createElement("article");
     card.innerHTML="<img alt=''><b></b><span>BEST　 WORST</span>";
     card.querySelector("img").src=window.SR_PORTRAITS[id];
     card.querySelector("b").textContent=NAMES[id];
     panel.querySelector("div").append(card);return card;
    });
    later(1050,()=>{
     cards.forEach(card=>{
      card.querySelector("img").src=avatar;
      card.querySelector("b").textContent="АСКИРКА";
      card.querySelector("span").textContent="ДА　　ДА";
     });
     panel.classList.add("azTaken");
    });
   });
   later(at+3000,()=>{
    panel.className="azDark";
    panel.innerHTML="<small>ON JUŻ TU JEST.</small><h2>Myśleliście, że to takie proste?</h2>";
   });
   later(at+5350,()=>d.close());
  });
 }
 async function story(stage,{demo=false,user=null,trio=[5,1,14],game,choice,quick=false}={}){
  if(!document.createElement("dialog").showModal)return;
  if(stage===1){
   if(!await scene(1))await scene(2);
   return;
  }
  if(!quick&&(await scene(3)||await scene(4)))return;
  const result=await window.A194.game(game??window.A194.random(),{demo,user});
  if(await aftermath(result,trio))return;
  if(!await scene(5,choice??Math.floor(Math.random()*lines.length)))await scene(7);
 }
 window.askirkaScene=story;
 if(!new URLSearchParams(location.search).has("askirka")||document.querySelector("dialog[open]"))return;
 const menu=document.createElement("dialog");
 menu.className="askirka aaMenu";
 menu.innerHTML='<section><small>A-194 / PODGLĄD BEZ ZAPISU</small><h2>Protokół Zero</h2><label>Minigra<select><option>Losowa · 20% każda</option></select></label><label>Przemowa<select><option>Losowa</option></select></label></section><button type="button">Do gry ✕</button>';
 const [games,quotes]=menu.querySelectorAll("select");
 window.A194.names.forEach(name=>games.add(new Option(name)));
 lines.forEach(parts=>quotes.add(new Option(parts.join(" "))));
 menu.querySelector("button").onclick=()=>menu.close();
 function preview(label,play){
  const button=document.createElement("button");
  button.textContent=label;
  button.onclick=async()=>{
   menu.close();
   try{await play({demo:true,game:games.selectedIndex?games.selectedIndex-1:undefined,choice:quotes.selectedIndex?quotes.selectedIndex-1:undefined})}
   finally{menu.showModal()}
  };
  menu.querySelector("section").append(button);
 }
 preview("▶ Minigra i finał",opts=>story(2,{...opts,quick:true}));
 preview("01　Projekt Mińsk",opts=>story(1,opts));
 preview("02　Protokół Zero od alarmu",opts=>story(2,opts));
 preview("▶ Oba etapy",async opts=>{await story(1,opts);await story(2,opts)});
 document.body.append(menu);menu.showModal();
})();
