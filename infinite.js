// Dedicated mode. Access is checked against an official result before opening the campaign.
window.Infinite=(()=>{
 const T=window.Term,cache=new Map();
 function get(k){if(cache.has(k))return cache.get(k);try{return JSON.parse(localStorage.getItem(k))}catch{return cache.get(k)}}
 function put(k,v){try{localStorage.setItem(k,JSON.stringify(v));cache.delete(k);return true}catch{cache.set(k,v);return false}}
 const proofKey="sr.release1.flight.classic";
 function unlock(run,variants){put(proofKey,{runId:run.runId,runToken:run.runToken,variants})}
 function access(a,pending){
  const proof=get(proofKey)||pending?.run;
  return {proof,likely:!!proof||!!a}
 }
 async function request(a,proof,action="check",score){
  const res=await fetch("https://xpukolsfjypczycqzjjp.supabase.co/functions/v1/sr-flight",{method:"POST",
   headers:{"Content-Type":"application/json",...(a?{Authorization:"Bearer "+a.token}:{})},
   body:JSON.stringify({action,runId:proof?.runId,runToken:proof?.runToken,score}),signal:AbortSignal.timeout(15000)});
  const data=await res.json();if(!res.ok)throw Error(data.error||"Błąd serwera");return data
 }
 function open(account,pending,classic,login){
  if(document.querySelector("dialog[open]"))return;
  const {proof,likely}=access(account,pending);
  const dlg=document.createElement("dialog");dlg.className="term";dlg.setAttribute("aria-label","Sesja nieskończona");
  dlg.innerHTML='<header><b>∞　SESJA NIESKOŃCZONA</b><button id="mute">♪</button><button id="quit">Wyjdź ✕</button></header><main></main><small class="termNotice"></small>';
  document.body.append(dlg);dlg.showModal();
  const q=x=>dlg.querySelector(x),main=q("main"),note=v=>q(".termNotice").textContent=v;
  const imgs={};for(const [id,path] of Object.entries({0:window.SR_PORTRAITS[14],1:window.SR_PORTRAITS[1],2:window.SR_PORTRAITS[5],3:window.SR_PORTRAITS[9],4:window.SR_PORTRAITS[0],art:"./assets/zieba.webp",absolute:"./assets/characters/askirka-zero.webp",fire:"./assets/characters/gagan-butrym.webp"})){
   imgs[id]=new Image();imgs[id].src=path
  }
  let info,key,state,r,s,raf,audio,muted=false,active=false,lastSaved=0,mode=1,offers,checkpoint;
  const mobile=!!window.matchMedia?.("(pointer: coarse)").matches;
  let auto=mobile;
  const pressed=new Set(),control={x:0,y:0,fire:false,dash:false},touch=new Map();
  function reset(){pressed.clear();touch.clear();Object.assign(control,{target:null,aim:null,fire:false,dash:false,x:0,y:0})}
  function stop(){active=false;cancelAnimationFrame(raf);reset()}
  function save(){
   if(!state)return;
   state.run=r;
   if(!put(key,state))note("Brak miejsca na zapis. Nie zamykaj okna podczas gry.")
  }
  function snapshot(){
   if(!s||!r)return;
   const {r:owner,add,shots,...rest}=s;
   r.live={...rest,shots:shots.map(b=>({...b,hit:[...b.hit]}))};save()
  }
  function page(html){stop();main.innerHTML=html;dlg.scrollTop=0;note("")}
  function btn(label,fn,cls="",parent=main){
   const b=document.createElement("button");b.type="button";b.className=cls;b.textContent=label;b.onclick=fn;parent.append(b);return b
  }
  function sound(hz,len=.11){
   if(muted)return;
   try{audio??=new AudioContext();if(audio.state==="suspended")audio.resume();
    const osc=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime;
    osc.type="triangle";osc.frequency.value=hz;osc.connect(gain);gain.connect(audio.destination);gain.gain.value=.066;gain.gain.exponentialRampToValueAtTime(.0001,now+len);osc.start();osc.stop(now+len)
   }catch{}
  }
  q("#mute").onclick=e=>{muted=!muted;e.target.textContent=muted?"♪ ×":"♪";sound(550)};
  q("#quit").onclick=()=>dlg.close();
  function close(){if(active)snapshot();stop();audio?.close();dlg.remove();window.removeEventListener("keydown",down,true);window.removeEventListener("keyup",up,true);window.removeEventListener("blur",pause);window.removeEventListener("pagehide",pause);document.removeEventListener("visibilitychange",hide)}
  dlg.onclose=close;
  dlg.oncancel=e=>{if(active){e.preventDefault();pause()}};
  function hide(){if(document.hidden)pause()}
  function down(e){
   if(!active)return;
   const code=e.code;
   if(["Space","ArrowLeft","ArrowRight","ArrowUp","ArrowDown","ShiftLeft","ShiftRight","KeyP","KeyW","KeyS","KeyD","KeyA"].includes(code))e.preventDefault();
   if(code==="KeyP"&&!e.repeat)return pause();
   if(code.startsWith("Shift")&&!e.repeat)control.dash=true;
   pressed.add(code)
  }
  function up(e){pressed.delete(e.code)}
  window.addEventListener("keydown",down,true);window.addEventListener("keyup",up,true);
  window.addEventListener("blur",pause);window.addEventListener("pagehide",pause);document.addEventListener("visibilitychange",hide);
  function gate(){
   page('<div class="termHero"><i>TRYB ZABLOKOWANY</i><h2>Sesja<br>nieskończona</h2></div><p>Ukończ i wyślij oficjalne głosowanie gościa (81 starć). Arcade Classic nie odblokowuje kampanii.</p>');
   btn("Przejdź do głosowania",()=>{dlg.close();classic()},"gold");
   if(!account)btn("Mam zapisany wynik • zaloguj",()=>{dlg.close();login()})
  }
  async function check(){
   if(!likely)return gate();
   page("<h3>Sprawdzam zaliczenie klasyka…</h3>");
   try{
    info=await request(account,proof);if(!dlg.open)return;if(info.locked)return gate();
    key="sr.release1.endless."+JSON.stringify(info.profile?["account",info.alias]:["guest","local"]);
    state=get(key)||{best:null,run:null,arsenal:[],played:0};
    r=state.run;s=null;home()
   }catch{page("<p>Nie udało się potwierdzić wyniku. Sprawdź połączenie. Postęp zostaje na urządzeniu.</p>");btn("Ponów",check)}
  }
  const time=v=>Math.floor(v/60)+" min "+Math.floor(v%60)+" s";
  const record=b=>"S"+b.semester+" · "+b.bosses+" bossów · "+b.ects+" ECTS · "+time(b.seconds)+" · warunki "+b.conditions+" · "+T.weapons[b.weapon]+" "+b.level+"/5";
  function home(){
   page('<div class="termHero"><i>ZIĘBA-ZARĘBA　/　LOT ∞</i><h2>Sesja<br>nieskończona</h2><p>Około 10 min na semestr. Po zaliczeniu możesz lecieć dalej.</p></div>');
   if(r)btn("▶ Wznów • semestr "+r.semester+" • "+T.stages[r.stage],resume,"gold");
   btn("Nowa kampania",()=>{if(!r)return setup();page("<h3>Rozpocząć od nowa?</h3><p>Wybór nowej broni zastąpi zapis tej kampanii.</p>");btn("Wybierz poziom",setup);btn("Wróć",home)},r?"":"gold");
   btn("🏆 Ranking lotów",ranking);btn("Sterowanie i zasady",guide);
   const p=document.createElement("p");p.textContent=(state.best?"Rekord • "+record(state.best):"Jeszcze bez rekordu")+" · Loty: "+state.played+" · Kolekcja: "+(state.arsenal.map(i=>T.weapons[i]).join(", ")||"—");main.append(p);
   main.append(window.Flight.collection(info.profile?account?.username:null));note("Automatyczny zapis na tym urządzeniu. Wyniki lotów są niezależne od głosowania.")
  }
  function guide(){
   page("<h2>Zasady lotu</h2><p>WASD lub strzałki poruszają gołębiem. Przytrzymaj spację, aby strzelać do najbliższego celu. Przytrzymanie myszy na planszy pozwala celować ręcznie. Shift wykonuje unik, P wstrzymuje lot.</p><p>Na telefonie przesuń kciuk po lewym polu lub planszy. Im większe wychylenie, tym szybszy lot. Auto strzela do najbliższego celu. Dotknij Auto, by przejść na ręczny ogień, i przytrzymaj Ogień, by strzelać. Po wyczerpaniu amunicji po 2,4 s dostaniesz 6 jednostek rezerwy. Zbieraj 🍞 na amunicję (+15), 💚 na leczenie i 🧊 w kotłowni. Unikaj czerwonych pól i fałszywych 🥐.</p><p>Broń, karty, przedmioty i ECTS przechodzą na następny semestr. Utrata ostatniego życia kończy lot, chyba że przysługuje Ci poprawka. Co semestr rośnie trudność. W siódmym czeka komisja.</p>");
   btn("Wróć",home)
  }
  async function ranking(action="check"){
   page("<h3>Ranking lotów</h3>");
   try{
    const list=await request(account,proof,action,state.best);
    if(!dlg.open)return;if(list.locked)return gate();info=list;
    const hint=document.createElement("p");hint.textContent="Rekordy zgłaszane przez graczy. Twój pseudonim: "+info.alias;main.append(hint);
    if(state.best)btn("Opublikuj mój rekord pod tym pseudonimem",()=>ranking("post"),"gold");
    btn("Usuń mój wpis",()=>{page("<h3>Wycofać wynik z rankingu?</h3>");btn("Tak, wycofaj",()=>ranking("remove"));btn("Anuluj",()=>ranking())});
    if(!info.scores.length)main.append(" Brak opublikowanych lotów.");
    info.scores.forEach((b,i)=>{const p=document.createElement("p");p.className="termRow";p.textContent=(i+1)+". "+b.alias+" • "+record(b);main.append(p)})
   }catch{note("Nie udało się zsynchronizować rankingu. Lokalny wynik jest bezpieczny.")}
   btn("Wróć",home)
  }
  function setup(){
   page("<h2>Wybierz trudność</h2><p>Domyślny poziom to Sesja. Trudność wzrośnie po każdym semestrze.</p>");
   offers=T.pick([0,1,2,3,4,5],3);
   T.classes.forEach((v,i)=>btn(v+" • "+"♥".repeat([5,3,2,1][i])+(i===3?" • bez wskrzeszenia":""),()=>{mode=i;weapons()},i===1?"gold wide":"wide"));
   btn("Wróć",home)
  }
  function weapons(){
   page("<h2>Wybierz broń</h2><p>Rozwiniesz ją w sklepiku do poziomu 5.</p>");
   for(const i of offers)btn(T.weapons[i]+" • "+T.descriptions[i],()=>{
    r=T.fresh(i,mode,proof?.variants||{});state.played++;if(!state.arsenal.includes(i))state.arsenal.push(i);
    save();ready()
   },"wide");
   btn("Wróć",home)
  }
  function resume(){
   if(r.tab==="death")return death();
   if(r.tab==="shop")return shop();
   if(r.tab==="draft")return draft();
   if(r.tab==="passed")return passed();
   ready()
  }
  function ready(){
   const st=T.stats(r),id=r.stage,group=r.groups[id-2]||[];
   const titles=["Ucieczka z wydziału","Kampus • blokada USOS",...r.groups.map(a=>a.map(i=>T.foes[i]).join(" + ")),"Stratosfera","Zięba-Zaręba"];
   const hint=["Przetrwaj 75 s w sali • 5 fal. Zbieraj ECTS za pokonane przybory i wybieraj ulepszenia.","Znajdź 3 urządzenia. Zdejmij osłony w zielonych kręgach. Pole WE wymaga 22 s, radar i USOS po 29 s. Zniszcz urządzenia w dowolnej kolejności.",...r.groups.map(a=>a.map(i=>T.attacks[i]).join(" • ")),"Przetrwaj lot na orbitę przez 40 s.","Przetrwaj 60 sekund wykładu. Zdrowie Zaręby jest nieskończone."];
   page('<i>SEMESTR '+r.semester+'　/　'+T.forms[T.form(r.semester)]+'</i><h2>'+titles[id]+'</h2><div class="termFaces"></div><p>'+hint[id]+'</p><p>'+T.weapons[r.weapon]+" "+r.level+"/5 · ♥ "+r.hp+"/"+r.max+" · "+r.cash+" ECTS · HP wrogów ×"+st.hp.toFixed(2)+'</p>');
   if(id===0&&!r.live)q(".termFaces").innerHTML='<div class="termIntro">„Spójrzmy na to z lotu ptaka!”<br>⚡ Student → Gołąb</div>';
   for(const b of id===6?["art"]:group){const im=imgs[b===1&&(r.variants.absolute||r.semester>=6)?"absolute":b===2&&(r.variants.fire||r.semester>=6)?"fire":b];q(".termFaces").append(im)}
   for(const n of [r.curse,r.anomaly])if(n>=0){const p=document.createElement("p");p.textContent="⚠ "+T.curses[n];main.append(p)}
   btn(r.live?"▶ Wznów lot":"▶ Start",launch,"gold");btn("Menu",home);note(mobile?"Lewy kciuk steruje lotem · Prawy wykonuje unik · Auto przełącza ostrzał":"Ruch: WASD lub przeciąganie · Ogień: spacja lub mysz · Unik: Shift · Pauza: P")
  }
  function score(){
   const b={semester:r.semester,bosses:r.bosses,ects:r.ects,seconds:Math.floor(r.seconds),conditions:r.conditions,weapon:r.weapon,level:r.level};
   const a=state.best;
   if(!a||b.semester>a.semester||b.semester===a.semester&&(b.bosses>a.bosses||b.bosses===a.bosses&&(b.ects>a.ects||b.ects===a.ects&&b.seconds>a.seconds)))state.best=b;
   return b
  }
  function pass(){
   window.Flight.award(info.profile?account?.username:null,[...(r.kills>=5?[2]:[]),...(r.stage===1?[3]:[]),...r.won.map(n=>[6,7,8,9,11][n]),...(r.stage===6&&r.loss===r.beforeLoss?[10]:[])]);
   stop();delete r.live;delete r.backup;T.credit(r,12);score();
   if(r.stage===6){r.tab="passed";save();passed();return}
   if(r.stage>=2&&r.stage<=4)r.hp=Math.min(r.max,r.hp+1);
   r.stage++;if(r.semester===7&&r.stage===3)r.stage++;
   r.bag=T.pick([0,1,2,3,4,5,6,7,8],r.semester>=5?5:9);
   r.tab="shop";save();shop()
  }
  function shop(){
   const list=[["Bułka • +1 ♥",5,()=>r.hp++,r.hp>=r.max],["Kawa • +18% prędkości",10,()=>T.give(r,1),r.perks[1]>=4],["Wzmacniacz • +30% mocy",15,()=>T.give(r,0)],["Młodszy rocznik • pomocnik",20,()=>T.give(r,7)],["Immunitet starosty • tarcza",25,()=>T.give(r,4)],["Warunek • dodatkowe życie",30,()=>r.revive=true,r.revive||r.mode===3||r.used],["Legitymacja • −50%",15,()=>r.discount=true,r.discount],["Tajemniczy przedmiot",12,()=>T.give(r,T.pick(T.available(r),1)[0])],["Ulepsz broń do "+(r.level+1)+"/5",10*r.level,()=>r.level++,r.level===5]];
   page("<i>ETAP ZALICZONY</i><h2>Sklepik studencki</h2><p>"+r.cash+" ECTS · ♥ "+r.hp+"/"+r.max+" · "+T.weapons[r.weapon]+" "+r.level+"/5</p><div class='termGrid'></div>");
   for(const i of r.bag){
    const [label,cost,apply,off]=list[i];if(off)continue;const price=Math.ceil(cost*(r.discount?.5:1));
    btn(label+" · "+price+" ECTS",()=>{r.cash-=price;apply();r.bag=r.bag.filter(n=>n!==i);save();shop()},"",q(".termGrid")).disabled=r.cash<price
   }
   btn("Dalej • "+T.stages[r.stage],()=>{r.tab="ready";save();ready()},"gold");btn("Zapisz i wyjdź",home)
  }
  function draft(){
   page("<i>AWANS ZA ECTS</i><h2>Wybierz kartę</h2>");
   function done(){r.tab="ready";save();launch()}
   r.options.forEach(i=>btn(T.cards[i],()=>{T.give(r,i);done()},"wide"));
   if(r.offer!==undefined&&r.offer!==null)btn("⚠ Ryzyko • "+T.risks[r.offer],()=>{T.risk(r,r.offer);done()},"wide warn")
  }
  function passed(){
   page('<div class="termHero"><i>SEMESTR '+r.semester+' ZALICZONY</i><h2>'+(r.semester===7?"Inżynier Gołąb":r.loss!==r.beforeLoss?"Zaliczone!":"Doktor rehabilitowany")+'</h2></div><p>'+(r.semester===7?"„Komisja jednogłośnie podjęła decyzję… Może pan kontynuować na drugim stopniu.”":"„No dobrze, proszę państwa. To teraz przypadek nieco bardziej skomplikowany.”")+'</p><p>'+record(score())+'</p>');
   btn("Semestr "+(r.semester+1)+" • zachowaj ekwipunek",()=>{r.semester++;r.hp=r.max;T.plan(r);save();ready()},"gold");
   btn("Przerwa • wróć później",home);btn("Ranking",()=>ranking())
  }
  function death(){
   page("<i>PRZYCZYNA • "+r.reason+"</i><h2>"+(r.used||r.mode===3?"Skreślony z listy":"Wizyta w dziekanacie")+"</h2><p>"+record(score())+"</p>");
   function revive(repeat=false,credit=false){
    if(repeat){const elapsed=r.seconds,damage=r.loss;r=JSON.parse(r.backup);r.seconds=elapsed;r.loss=damage}
    if(credit){let n=2;for(let i=0;i<8&&n;i++)while(n&&r.perks[i]){r.perks[i]--;n--;if(i===6)r.max=Math.max(1,r.max-1)}}
    r.used=true;r.conditions++;r.hp=repeat||credit?r.max:1;r.tab="ready";
    if(r.live){r.live.inv=3;r.live.heat=0}save();ready()
   }
   if(!r.used&&r.mode!==3){
    btn("Warunek • wróć z 1 ♥",()=>revive());
    if(r.perks.reduce((a,b)=>a+b)>=2)btn("Kredyt ECTS • pełne życie za 2 ulepszenia",()=>revive(false,true));
    btn("Powtórz etap od początku",()=>revive(true))
   }
   btn("Zakończ lot",()=>{r=null;save();home()},"warn")
  }
 function pause(){
   if(!active)return;
   stop();snapshot();ready()
  }
  function launch(){
   page('<canvas width="800" height="500" tabindex="-1" aria-label="Arena lotu"></canvas><div class="termKeys"><div id="termPad" aria-label="Joystick"><i></i></div><button id="termAuto"></button><button id="termFire">Ogień</button><button id="termDash">Unik</button><button id="termPause">Ⅱ Pauza</button></div>');
   s=T.init(r);
   if(r.live){
    Object.assign(s,r.live);s.shots=s.shots.map(b=>({...b,hit:new Set(b.hit)}));delete r.live
   }else{delete r.backup;r.backup=JSON.stringify(r)}
   const c=q("canvas"),ctx=c.getContext("2d");c.focus({preventScroll:true});active=true;lastSaved=s.t;sound(660);
   const coords=e=>{const b=c.getBoundingClientRect(),scale=Math.min(b.width/800,b.height/500);
    return {x:400+(e.clientX-b.left-b.width/2)/scale+(s.camera?.x||0),y:250+(e.clientY-b.top-b.height/2)/scale+(s.camera?.y||0)}};
   const pad=q("#termPad"),knob=q("#termPad i"),toggle=q("#termAuto"),fire=q("#termFire");
   function showAuto(){
    toggle.textContent=auto?"Auto ✓":"Auto ✕";
    toggle.setAttribute("aria-pressed",String(auto));
    fire.hidden=auto
   }
   toggle.onclick=()=>{auto=!auto;showAuto()};
   showAuto();
   let stick=null;
   function handle(e){
    if(touch.get(e.pointerId)==="aim"){control.aim=coords(e);return}
    if(stick?.id!==e.pointerId)return;
    const dx=e.clientX-stick.x,dy=e.clientY-stick.y,len=Math.hypot(dx,dy);
    // Let the origin follow a long swipe so reversing takes only a short flick.
    const radius=34,scale=Math.min(1,radius/(len||1));
    stick.x+=dx*(1-scale);stick.y+=dy*(1-scale);
    stick.dx=len>4?dx/len:0;stick.dy=len>4?dy/len:0;
    stick.power=Math.min(1,Math.max(0,(len-4)/(radius-4)));
    knob.style.transform="translate("+dx*scale+"px,"+dy*scale+"px)"
   }
   function release(e){
    const type=touch.get(e.pointerId);touch.delete(e.pointerId);
    if(type==="aim")control.aim=null;
    if(stick?.id===e.pointerId){stick=null;knob.style.transform=""}
   }
   for(const b of [c,pad,fire]){
    b.onpointerdown=e=>{
     const type=b===fire?"fire":b===c&&e.pointerType==="mouse"?"aim":"move";
     if(type==="move"&&stick)return;
     b.setPointerCapture(e.pointerId);touch.set(e.pointerId,type);
     if(type==="move")stick={id:e.pointerId,x:e.clientX,y:e.clientY};
     handle(e)
    };
    b.onpointermove=handle;b.oncontextmenu=e=>e.preventDefault();
    b.onlostpointercapture=b.onpointercancel=b.onpointerup=release
   }
   q("#termDash").onpointerdown=()=>control.dash=true;q("#termPause").onclick=pause;
   let prev=performance.now(),beat=0,lastLoss=r.loss;
   function loop(now){
    if(!active)return;
    const keys=(...a)=>Number(a.some(n=>pressed.has(n)));
    control.x=keys("ArrowRight","KeyD")-keys("ArrowLeft","KeyA");
    control.y=keys("ArrowDown","KeyS")-keys("ArrowUp","KeyW");
    control.throttle=1;
    if(stick&&!control.x&&!control.y){
     control.x=stick.dx;control.y=stick.dy;control.throttle=stick.power
    }
    const automatic=auto&&T.canFire(s);
    control.fire=automatic||keys("Space")||control.aim||[...touch.values()].includes("fire");
    s.aim=control.aim;let dt=Math.min(.18,(now-prev)/1000);prev=now;
    while(dt>0){
     const f=Math.min(1/90,dt),out=T.step(s,control,f);dt-=f;
     if(out==="pass"){sound(980,.42);return pass()}
     if(out==="death"){
      r.reason=s.reason;r.tab="death";score();snapshot();sound(60,.7);
      if(r.used||r.mode===3){const last=r;r=null;save();r=last}
      return death()
     }
     if(out==="level"){
      r.tab="draft";r.options=T.pick(T.available(r),3);
      r.offer=T.pick([0,1,2,3,4,5].filter(i=>!r.risks.includes(i)&&(i!==2||r.max>1)),1)[0]??null;
      snapshot();sound(1100);return draft()
     }
    }
    if(s.t-lastSaved>=5){snapshot();lastSaved=s.t}
    if(r.loss>lastLoss){sound(82,.22);lastLoss=r.loss}
    if(s.t>beat){
     const n=s.ids[0]??(s.idx===6?6:5);
     sound([146,164,110,123,185,196,246][n]*[1,1.5,2,1.25][Math.floor(s.t*2)%4],.16);beat=s.t+.47-n*.018
    }
    window.drawTerm(ctx,s,imgs);raf=requestAnimationFrame(loop)
   }
   loop(prev)
  }
  check()
 }
 return {open,unlock,access}
})();
