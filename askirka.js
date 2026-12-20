// Projekt Mińsk — fictional interludes, separate from scoring.
(() => {
 const lines=[
  ["Proszę państwa, to jest fizyka,", "a nie demokracja."],
  ["Ja nie łamię praw fizyki.", "Ja je ustanawiam."],
  ["Prawa fizyki są takie same dla wszystkich.", "Kryteria zaliczenia już nie."]
 ];
 const photo="./assets/absolute-askirka.webp",avatar="./assets/characters/absolute-askirka.webp";
 const frames=[
  "",
  `<div class="aaRadar"></div><small>ПЕРЕХВАТ СИГНАЛА</small><h2>Przechwycono sygnał<br>z Mińska</h2><code>53°54′ N · 27°34′ E &nbsp; ▮▮▮▮▯</code>`,
  `<article><small>PROJEKT MIŃSK / FIKCJA</small><h2>Obiekt A-194</h2><p>Białoruś<br>Fizyka eksperymentalna</p><hr><b>Poszukiwany przez prawa fizyki</b><em>СОВЕРШЕННО СЕКРЕТНО</em></article>`,
  `<img class="aaGlitch" src="./assets/characters/askirka.webp" alt=""><div class="aaMeter"></div><h2>Uszkodzenie zabezpieczeń</h2><strong>Stabilność obiektu · 23%</strong><p>ΔE = Q − W &nbsp; / &nbsp; U = IR</p>`,
  `<img class="aaEscape" src="${photo}" alt=""><small>ALARM / A-194</small><h2>Obiekt wydostał się<br>z laboratorium</h2>`,
  `<img class="aaReveal" src="${photo}" alt="Absolute Askirka"><div class="aaSpeech" aria-live="polite"><p></p><b></b></div>`,
  `<img class="aaPortrait" src="${avatar}" alt="Nowy awatar"><small>FORMA ABSOLUTNA</small><h2>Absolute Askirka</h2>`
 ];
 const lengths=[0,2600,4600,3200,3900,12500,3000];
 let sound;
 function tone(phase){
  if(matchMedia("(prefers-reduced-motion: reduce)").matches||!window.AudioContext)return;
  try{
   sound??=new AudioContext();
   if(sound.state==="suspended")sound.resume().catch(()=>{});
   const group=sound.createGain();
   group.gain.value=.046;
   group.connect(sound.destination);
   const notes=phase===5?[55,82.4,110,164.8,220,329.6]:phase===3?[430,320,430,320,430]:phase===4?[100,80,60,45]:[740,880,440];
   notes.forEach((hz,i)=>{
    const osc=sound.createOscillator(),gain=sound.createGain();
    const t=sound.currentTime+i*(phase===5 ? .39 : .24),len=phase===5?4.1:.22;
    osc.type=phase===5?"triangle":"sine";
    osc.frequency.value=hz;
    gain.gain.setValueAtTime(0,t);
    gain.gain.linearRampToValueAtTime(.8,t+.04);
    gain.gain.exponentialRampToValueAtTime(.001,t+len);
    osc.connect(gain);gain.connect(group);osc.start(t);osc.stop(t+len);
   });
   return ()=>{group.disconnect();if(sound.state==="running")sound.suspend().catch(()=>{});};
  }catch{}
 }
 function scene(phase,choice=Math.floor(Math.random()*3)){
  return new Promise(resolve=>{
   const d=document.createElement("dialog");
   if(!d.showModal)return resolve();
   d.className="askirka aa"+phase;
   d.setAttribute("aria-label","Projekt Mińsk · "+phase);
   d.innerHTML=`<header>PROJEKT MIŃSK &nbsp; / &nbsp; 0${phase}</header><section>${frames[phase]}</section><button type="button">Pomiń ✕</button>`;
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
    after(()=>say(0),3100);after(()=>say(1),7200);
   }
  });
 }
 window.askirkaScene=scene;
 if(!new URLSearchParams(location.search).has("askirka")||document.querySelector("dialog[open]"))return;
 const menu=document.createElement("dialog");
 menu.className="askirka aaMenu";
 menu.innerHTML='<section><small>PROJEKT MIŃSK / PODGLĄD</small><h2>Absolute Askirka</h2><p>Wybierz kwestię finałową</p></section><button type="button">Do gry ✕</button>';
 menu.querySelector("button").onclick=()=>menu.close();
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
