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
    <div class="aaRec">● REC　 CAM 04 — LABORATORIUM FIZYKI<br><time></time></div>
    <div class="aaLog">${[1,2,3].map(n=>'<p>ZABEZPIECZENIE NR '+n+' <b>UTRACONE</b></p>').join("")}<p>LOKALIZACJA OBIEKTU <b>NIEZNANA</b></p></div>
   </div>
   <div class="aaHere">ON JUŻ TU JEST.</div>
   <div class="aaBurst"><div class="aaHole"></div>
    <div class="aaCore"><img class="aaBefore" src="${old}" alt="">
     ${Array.from({length:16},(_,i)=>'<i style="--angle:'+i*22.5+'deg"></i>').join("")}
     <img class="aaAfter" src="${avatar}" alt="Absolute Askirka"></div>
    <h2>☢ Obiekt A-194 uwolniony</h2>
   </div>`,
  `<img class="aaReveal" src="${photo}" alt="Absolute Askirka"><div class="aaSpeech" aria-live="polite"><p></p><b></b></div>`,
  `<img class="aaPortrait" src="${avatar}" alt="Nowy awatar"><small>FORMA ABSOLUTNA</small><h2>Absolute Askirka</h2>`
 ];
 const lengths=[0,2550,5300,5000,15000,11500,3000];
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
    for(let i=0;i<38;i++)noise(4.5*Math.sqrt(i/38),.025,.9);
    for(let i=0;i<5;i++)note(i*.9,.76,390,630,.42,"triangle");
   }
   if(phase===4){
    for(let i=0;i<4;i++){
     note(i*1.6,2,260,650,.55,"triangle");
     note(i*1.6+1,1.15,650,290,.39,"triangle");
     noise(3.1+i*.84,.15,.6);
    }
    noise(6.83,.17,.9);
    note(10,1.6,130,34,1);note(10.85,3.8,100,35,1.4);
    noise(10.85,1.6,.95);note(11,3.7,165,83,.57,"triangle");
   }
   if(phase===5){
    [[55,82.4,110,164.8],[43.65,87.3,130.81,174.6],[41.2,82.4,123.47,164.8],[55,110,164.8,220]].forEach((chord,i)=>
     chord.forEach((f,j)=>note(i*2.52+j*.12,3.9,f,f*1.003,i===0 ? .37 : .2,"triangle")));
    noise(11,.25,.7);
   }
   if(phase===6)note(0,2.4,165,330,.52);
   return ()=>group.disconnect();
  }catch{}
 }
 function scene(phase,choice=Math.floor(Math.random()*3)){
  return new Promise(resolve=>{
   const d=document.createElement("dialog");
   if(!d.showModal)return resolve();
   d.className="askirka aa"+phase;
   d.setAttribute("aria-label","Protokół Zero · "+phase);
   d.innerHTML=`<header>PROTOKÓŁ ZERO &nbsp; / &nbsp; 0${phase}</header><section>${frames[phase]}</section><button type="button">Pomiń ✕</button>`;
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
    d.remove();resolve();
   };
   d.querySelector("button").onclick=close;
   after(close,lengths[phase]);
   if(phase===1){
    const radio=synth?.getVoices().find(v=>/^ru/i.test(v.lang));
    if(radio&&window.SpeechSynthesisUtterance&&!synth.speaking&&!synth.pending){
     const u=new SpeechSynthesisUtterance("Перехват сигнала. Минск.");
     u.voice=radio;u.lang="ru-RU";speaking=true;synth.speak(u);
    }
   }
   if(phase===3)[76,42,23].forEach((value,i)=>after(()=>d.querySelector("strong").textContent=value+"%",900+i*950));
   if(phase===4){
    const cuts=[".aaAlarm",".aaCam",".aaHere",".aaBurst"].map(s=>d.querySelector(s));
    function cut(n){cuts.forEach((node,i)=>node.hidden=i!==n)}
    cut(0);
    after(()=>cut(1),3000);after(()=>cut(2),7000);after(()=>cut(3),10000);
    const time=d.querySelector("time");
    for(let i=0;i<4;i++)after(()=>time.textContent=new Date().toLocaleString("pl-PL"),3000+i*1000);
    d.querySelectorAll(".aaLog p").forEach((p,i)=>{
     p.hidden=true;after(()=>p.hidden=false,3100+i*840);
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
    after(()=>say(0),2750);after(()=>say(1),6730);
   }
  });
 }
 window.askirkaScene=scene;
 if(!new URLSearchParams(location.search).has("askirka")||document.querySelector("dialog[open]"))return;
 const menu=document.createElement("dialog");
 menu.className="askirka aaMenu";
 menu.innerHTML='<section><small>PROTOKÓŁ ZERO / PODGLĄD</small><h2>Absolute Askirka</h2><p>Wybierz kwestię finałową</p></section><button type="button">Do gry ✕</button>';
 menu.querySelector("button").onclick=()=>menu.close();
 const escape=document.createElement("button");
 escape.textContent="▶ Tylko ucieczka · CAM 04";
 escape.onclick=async()=>{menu.close();await scene(4);menu.showModal()};
 menu.querySelector("section").append(escape);
 lines.forEach((line,i)=>{
  const button=document.createElement("button");
  button.textContent="▶ "+line.join(" ");
  button.onclick=async()=>{
   menu.close();
   for(let p=1;p<=6;p++)await scene(p,i);
   menu.showModal();
  };
  menu.querySelector("section").append(button);
 });
 document.body.append(menu);menu.showModal();
})();
