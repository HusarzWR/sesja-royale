// Dedicated mode. Access is checked against an official result before opening the campaign.
window.Infinite=(()=>{
 const A=window.FlightArt,U=window.Study,T=window.Term,cache=new Map();
 function get(k){if(cache.has(k))return cache.get(k);try{return JSON.parse(localStorage.getItem(k))}catch{return cache.get(k)}}
 function put(k,v){try{localStorage.setItem(k,JSON.stringify(v));cache.delete(k);return true}catch{cache.set(k,v);return false}}
 const proofKey="sr.release2.flight.classic";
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
  const dlg=document.createElement("dialog");dlg.className="term";dlg.setAttribute("aria-label","Z lotu ptaka — Kampania");
  dlg.innerHTML='<div class="flightShell"><header><b>Z LOTU PTAKA</b><button id="mute">♪</button><button id="quit">Wyjdź ✕</button></header><main></main><small class="termNotice"></small></div>';
  document.body.append(dlg);dlg.showModal();
  const q=x=>dlg.querySelector(x),main=q("main"),note=v=>q(".termNotice").textContent=v;
  const imgs={};for(const [id,path] of Object.entries({0:window.SR_PORTRAITS[14],1:window.SR_PORTRAITS[1],2:window.SR_PORTRAITS[5],3:window.SR_PORTRAITS[9],4:window.SR_PORTRAITS[0],art:"./assets/zieba.webp",absolute:"./assets/characters/askirka-zero.webp",fire:"./assets/characters/gagan-butrym.webp"})){
   imgs[id]=new Image();imgs[id].src=path
  }
  let info,key,state,r,s,raf,audio,muted=false,active=false,lastSaved=0,mode=1,bird=0,offers,checkpoint;
  const mobile=!!window.matchMedia?.("(pointer: coarse)").matches;
  // Keep the dialog modal and promote its contents, not the dialog itself.
  const shell=q(".flightShell")
  const canExpand=mobile&&shell.requestFullscreen&&document.fullscreenEnabled!==false
  let clearGesture=()=>{},fullButton
  function screenChanged(){
   clearGesture()
   if(!fullButton)return
   const full=document.fullscreenElement===shell
   fullButton.textContent=active?(full?"⤡":"⛶"):(full?"⤡ Wyjdź z pełnego ekranu":"⛶ Pełny ekran")
   fullButton.setAttribute("aria-label",full?"Wyjdź z pełnego ekranu":"Pełny ekran")
   fullButton.setAttribute("aria-pressed",String(full))
  }
  async function expand(){
   try{
    if(document.fullscreenElement===shell)await document.exitFullscreen()
    else await shell.requestFullscreen()
   }catch{
    if(fullButton)fullButton.hidden=true
    note("Przeglądarka zachowała paski. Gra zajmuje całe dostępne okno.")
   }
  }
  document.addEventListener("fullscreenchange",screenChanged)
  window.addEventListener("resize",screenChanged)
  let auto=mobile;
  const pressed=new Set(),control={x:0,y:0,fire:false,dash:false},touch=new Map();
  function reset(){pressed.clear();touch.clear();Object.assign(control,{target:null,aim:null,fire:false,dash:false,dish:false,launch:false,echo:false,app:0,meal:0,holding:false,x:0,y:0})}
  function stop(){active=false;clearGesture();clearGesture=()=>{};fullButton=null;cancelAnimationFrame(raf);reset()}
  function save(){
   if(!state)return;
   state.run=r;
   if(!put(key,state))note("Brak miejsca na zapis. Nie zamykaj okna podczas gry.")
  }
  function snapshot(){
   if(!s||!r)return;
   if(s.bricks){r.live=s;save();return}
   const {r:owner,add,shots,hits,bursts,stopFrame,...rest}=s;
   r.live={...rest,shots:shots.map(b=>({...b,hit:[...b.hit]}))};save()
  }
  function page(html){stop();main.innerHTML=html;dlg.scrollTop=0;shell.scrollTop=0;note("")}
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
  function close(){
   document.removeEventListener("fullscreenchange",screenChanged)
   window.removeEventListener("resize",screenChanged)
   if(document.fullscreenElement===shell)document.exitFullscreen().catch(()=>{})
   if(active)snapshot();stop();audio?.close();dlg.remove();window.removeEventListener("keydown",down,true);window.removeEventListener("keyup",up,true);window.removeEventListener("blur",pause);window.removeEventListener("pagehide",pause);document.removeEventListener("visibilitychange",hide)}
  dlg.onclose=close;
  dlg.oncancel=e=>{if(active){e.preventDefault();pause()}};
  function hide(){if(document.hidden)pause()}
  function down(e){
   if(!active)return;
   const code=e.code;
   if(["Space","ArrowLeft","ArrowRight","ArrowUp","ArrowDown","ShiftLeft","ShiftRight","KeyP","KeyW","KeyS","KeyD","KeyA"].includes(code))e.preventDefault();
   if(code==="KeyP"&&!e.repeat)return pause();
   if(s.bricks){
    if(!e.repeat&&code==="Space")control.launch=true
    if(!e.repeat&&code==="KeyE")control.echo=true
    pressed.add(code);return
   }
   if(r.bird===15&&!e.repeat&&/^Digit[123]$/.test(code))control.app=Number(code.at(-1))
   if(r.bird===11&&!e.repeat&&["KeyE","KeyF"].includes(code))control.meal=code==="KeyE"?5:10
   if(code==="KeyE"&&r.pet&&!e.repeat)control.dish=true
   if(code.startsWith("Shift")&&!e.repeat)control.dash=true;
   pressed.add(code)
  }
  function up(e){pressed.delete(e.code)}
  window.addEventListener("keydown",down,true);window.addEventListener("keyup",up,true);
  window.addEventListener("blur",pause);window.addEventListener("pagehide",pause);document.addEventListener("visibilitychange",hide);
  function gate(){
   page('<div class="termHero"><i>TRYB ZABLOKOWANY</i><h2>Z lotu ptaka<br>Kampania</h2></div><p>Głosowanie już za Tobą? Na urządzeniu, na którym głosowano, przypisz wynik do konta w raporcie. Tutaj zaloguj się na to samo konto. Kampanię odblokowuje wyłącznie głosowanie rankingowe (81 starć).</p>');
   if(!account)btn("Mam wynik na koncie • Zaloguj się",()=>{dlg.close();login()},"gold")
   else btn("Zaloguj się na inne konto",()=>{dlg.close();login()})
   btn("Przejdź do głosowania",()=>{dlg.close();classic()});
  }
  async function check(){
   if(!likely)return gate();
   page("<h3>Sprawdzam zaliczenie klasyka…</h3>");
   try{
    info=await request(account,proof);if(!dlg.open)return;if(info.locked)return gate();
    key="sr.release2.endless."+JSON.stringify(info.profile?["account",info.alias]:["guest","local"]);
    state=get(key)||{best:null,run:null,arsenal:[],played:0};
    state.winners??={}
    state.mastery??={}
    if(state.best?.semester>5){state.legacyBest=state.best;state.best=null}
    if(state.run?.semester>5){
     state.legacyRun=state.run
     state.winners[state.run.bird??0]??={legacy:true}
     state.run=null
    }
    r=restore(state.run);s=null
    if(r?.semester===5&&(r.tab==="passed"||r.queue?.includes("passed")))return finish(true)
    save();home()
   }catch{page("<p>Nie udało się potwierdzić wyniku. Sprawdź połączenie. Postęp zostaje na urządzeniu.</p>");btn("Ponów",check)}
  }
  const time=v=>Math.floor(v/60)+" min "+Math.floor(v%60)+" s";
  const record=b=>"S"+b.semester+" · "+b.bosses+" bossów · "+b.ects+" ECTS · "+time(b.seconds)+" · warunki "+b.conditions+" · "+T.weapons[b.weapon]+" "+b.level+"/5";
  function home(){
   page('<div class="termHero"><i>SEMESTRY I–V</i><h2>Z lotu ptaka<br>Kampania</h2><p>Wybierz ptaka i broń. Przetrwaj pięć semestrów, wykonaj misje i zdaj egzaminy. Każdy semestr kończy pojedynek z Zarębą.</p></div>');
   const line=document.createElement("div");line.className="flightLine"
   for(const id of [0,8,11,13,15,18,7])line.append(badge(id))
   main.append(line)
   if(r)btn("▶ Wznów • semestr "+r.semester+" • "+(r.bird===15&&r.stage===5?"Rozbij sesję":T.stages[r.stage]),resume,"gold");
   btn("Nowa kampania",()=>{if(!r)return setup();page("<h3>Rozpocząć od nowa?</h3><p>Wybór nowej broni zastąpi zapis tej kampanii.</p>");btn("Wybierz poziom",setup);btn("Wróć",home)},r?"":"gold");
   btn("Gablota zwycięzców • "+U.roster.filter(i=>state.winners[i]).length+"/"+U.roster.length,gallery)
   if(state.report)btn("Ostatni raport",()=>report())
   btn("🏆 Ranking lotów",ranking);btn("Sterowanie i zasady",guide);
   const p=document.createElement("p");p.textContent=(state.best?"Rekord • "+record(state.best):"Jeszcze bez rekordu")+" · Loty: "+state.played+" · Kolekcja: "+(state.arsenal.map(i=>T.weapons[i]).join(", ")||"—");main.append(p);
   main.append(window.Flight.collection(info.profile?account?.username:null));note("Automatyczny zapis na tym urządzeniu. Wyniki lotów są niezależne od głosowania.")
  }
  function guide(){
   page("<h2>Zasady lotu</h2><p>WASD lub strzałki poruszają ptakiem. Przytrzymaj spację, aby strzelać do najbliższego celu. Przytrzymanie myszy na planszy pozwala celować ręcznie. Shift wykonuje unik, P wstrzymuje lot.</p><p>Na telefonie dotknij lewej połowy ekranu i przeciągnij kciuk. Joystick podąża za palcem i znika po puszczeniu. Obróć telefon poziomo, aby powiększyć arenę. Jeśli przeglądarka pozwala, przyciskiem ⛶ ukryjesz jej paski. Im większe wychylenie, tym szybszy lot. Auto strzela do najbliższego celu. Dotknij Auto, by przejść na ręczny ogień, i przytrzymaj Ogień, by strzelać. Po wyczerpaniu amunicji po maksymalnie 2,4 s dostaniesz 6 jednostek rezerwy. Zbieraj 🍞 na amunicję (+15), 💚 na leczenie i 🧊 w kotłowni. Unikaj czerwonych pól i fałszywych 🥐.</p><p>Broń, karty, przedmioty i ECTS przechodzą na następny semestr. Utrata ostatniego życia kończy lot, chyba że przysługuje Ci poprawka. Każdy ptak zyskuje +20% obrażeń za każdy ukończony semestr. Premia rośnie do +80% w V semestrze i zeruje się w nowej kampanii. Pokonaj Zarębę na końcu V semestru, aby zdobyć złotą ramkę.</p>");
   main.append("Poza Kiwicepsem każdy ptak ma własny rozwój na tym urządzeniu. Zakończony lot daje 1 punkt plus 1 za każdy zdany semestr. Rozdaj punkty przy wyborze broni. Po zwycięstwie możesz przenieść broń i karty do nowej kampanii tym samym ptakiem. ")
   main.append("Bezpośrednie trafienia mają 5% szansy na podwójne obrażenia. Kolejne eliminacje w ciągu 2 sekund tworzą serię. Przy awansie i w sklepie możesz ulepszyć wybraną kartę bez zajmowania miejsca. Masz 8 miejsc na rzadkie, 6 na epickie i 4 na legendarne. Kiwiceps rośnie po każdym chlebie bez kart i punktów rozwoju. Kura wybiera burzę (E) lub nawałnicę (F). Szpaczka obsługuje tablet dotykiem albo klawiszami 1–3. Zwykle XP dają karty, ECTS wydajesz po kampusie i egzaminie. Poziom V broni i pasująca karta uruchamiają ewolucję. W pauzie zajrzyj do indeksu.")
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
    const scores=info.scores.filter(b=>b.semester<=5)
    if(!scores.length)main.append(" Brak opublikowanych lotów.");
    scores.forEach((b,i)=>{const p=document.createElement("p");p.className="termRow";p.textContent=(i+1)+". "+b.alias+" • "+record(b);main.append(p)})
   }catch{note("Nie udało się zsynchronizować rankingu. Lokalny wynik jest bezpieczny.")}
   btn("Wróć",home)
  }
  function setup(){
   page(banner(1,"01 / 03　•　REKRUTACJA","Wybierz trudność")+"<p>Po czasie bez obrażeń odzyskujesz 1 ♥. Na pierwszych trzech poziomach trwa to odpowiednio 5, 6 i 7 s. Po etapie odzyskujesz 1 ♥. Doktorat zaczynasz z 2 ♥. Przetrwaj pierwszą arenę po +1 maks. ♥. Możesz zdobywać karty zdrowia, ale nie ma automatycznej regeneracji ani wskrzeszeń poza zapasowymi życiami iGołębia.</p>");
   offers=T.pick([0,1,2,3,4,5],3);
   T.classes.forEach((v,i)=>btn(v+" • "+"♥".repeat([5,3,3,2][i])+(i===3?" • bez wskrzeszenia":""),()=>{mode=i;flock()},i===1?"gold wide":"wide"));
   btn("Wróć",home)
  }
  function banner(n,label,title){
   const [,glow,tint]=A.theme(n)
   return '<div class="flightBanner" style="--glow:'+glow+';--sky:'+tint+'"><i>'+label+'</i><h2>'+title+'</h2></div>'
  }
  function badge(id,n=1){
   const canvas=document.createElement("canvas")
   canvas.width=160;canvas.height=112;canvas.className="flightBadge"
   const c=canvas.getContext("2d");c.translate(80,60);c.scale(2.4,2.4);A.bird(c,id,-.04,n)
   return canvas
  }
  function flock(){
   page(banner(1,"02 / 03　•　"+T.classes[mode],"Wybierz ptaka")+'<div class="flock"></div>')
   U.roster.forEach(i=>{
    const [name,desc,,color]=U.birds[i]
    const b=btn(name,()=>{bird=i;weapons()},"birdChoice",q(".flock"))
    if(state.winners[i])b.className+=" laureate"
    else b.style.borderColor=color
    b.innerHTML="<strong>"+(state.winners[i]?"♛ ":"")+name+"</strong>"
    b.append(badge(i))
    const points=state.mastery[i]?.points
    if(i!==13&&points)b.append("✦ "+points+" pkt do wydania")
    const sub=document.createElement("span");sub.textContent=desc;b.append(sub)
   })

   btn("Wróć",setup)
  }
  const skills=["Obrażenia","Szybkostrzelność","Czas do zapasowej amunicji","Pojemność magazynka","Maks. HP"]
  function mastery(id){
   return state.mastery[id]??={points:0,levels:[0,0,0,0,0]}
  }
  function bonuses(levels){
   return skills.map((name,i)=>i===4?name+" +"+levels[i]:name+" "+(i===2?"−"+((1-.95**levels[i])*100).toFixed(1):"+"+5*levels[i])+"%").join(" · ")
  }
  function training(id,back){
   const m=mastery(id)
   page(banner(1,"ROZWÓJ BEZ LIMITU　•　"+m.points+" pkt",U.birds[id][0])+"<p>Dodatkowe serce kosztuje 5 punktów. Pozostałe poziomy kosztują po 1 punkcie. Premie obowiązują od następnego lotu tym ptakiem. Skrócenie czasu liczy się od poprzedniej wartości.</p><p>"+bonuses(m.levels)+"</p>")
   skills.forEach((name,i)=>{
    const cost=i===4?5:1
    btn(name+(i===4?" +1 ♥":i===2?" −5%":" +5%")+" · poz. "+m.levels[i]+" · "+cost+" pkt",()=>{
     if(m.points<cost)return
     m.points-=cost;m.levels[i]++;save();training(id,back)
    },"wide").disabled=m.points<cost
   })
   btn("Rozdaj od nowa",()=>{
    m.points+=m.levels.reduce((sum,n,i)=>sum+n*(i===4?5:1),0);m.levels.fill(0);save();training(id,back)
   }).disabled=!m.levels.some(Boolean)
   btn("Gotowe",back,"gold")
  }
  function winningBuild(d){
   if(!d?.won)return null
   if(d.build)return d.build
   // Earlier reports stored only the displayed weapon and card names.
   const evolved=U.names.indexOf(d.weapon)
   const weapon=evolved>=0?evolved:T.weapons.findIndex(name=>d.weapon.startsWith(name+" "))
   if(weapon<0)return null
   const perks=T.cards.map(()=>0)
   for(const entry of d.gear){
    const [name,n]=entry.split(" ×"),i=T.cards.indexOf(name)
    if(i>=0&&Number.isInteger(+n))perks[i]=+n
   }
   return {weapon,level:evolved>=0?5:Number(d.weapon.match(/([1-5])\/5/)?.[1]||1),perks}
  }
  function beginFlight(i,build){
   r=T.fresh(i,mode,proof?.variants||{},bird)
   if(bird===13)r.breadCount=build?.breadCount||0
   else{
    r.trainingStats=mastery(bird).levels.slice()
    r.max+=r.trainingStats[4];r.hp=r.max
   }
   if(build&&bird!==13){
    r.inherited=true;r.level=build.level
    for(const [id,n] of build.perks.entries()){
     for(let j=0;j<n;j++)if(!U.upgrade(r,id))break
    }
   }
   state.played++;if(!state.arsenal.includes(i))state.arsenal.push(i)
   save();ready()
  }
  function weapons(){
   const m=mastery(bird),build=winningBuild(state.winners[bird])
   if(bird===13){
    page(banner(1,"03 / 03　•　Kiwiceps","Wybierz rękawice")+"<p>Chleb wzmacnia siedem statystyk do III semestru. Od IV zasięg wynosi zawsze 50 px. Nowy lot zaczynasz od zera.</p>")
    for(const i of offers)btn(U.gloves[i],()=>beginFlight(i),"wide")
    if(build){
     const breadCount=build.breadCount??state.winners[bird].stats?.find(([key])=>key==="Zjedzone chleby")?.[1]??0
     if(breadCount)btn("Przenieś zwycięski trening • "+U.gloves[build.weapon]+" • 🍞 "+breadCount,()=>beginFlight(build.weapon,{breadCount}),"wide gold")
    }
    btn("Wróć",flock)
    return
   }
   page(banner(1,"03 / 03　•　"+U.birds[bird][0],"Wybierz broń")+"<p>Wybierz nową broń, aby zacząć bez kart. Broń V z pasującą kartą ewoluuje.</p>")
   for(const i of offers)btn(T.weapons[i]+" • "+T.descriptions[i]+" • "+T.cards[U.needs[i]]+" → "+U.names[i],()=>beginFlight(i),"wide")
   if(build){
    btn("Przenieś zwycięski build • "+T.weapons[build.weapon]+" "+build.level+"/5",()=>{
     page(banner(1,"NOWA KAMPANIA　•　"+T.classes[mode],T.weapons[build.weapon]+" "+build.level+"/5")+"<p>Przenosisz broń i zgodne karty z ostatniego zwycięstwa. ECTS, dodatkowe życia, ryzyka, kary i zdolności zebrane w trakcie lotu resetują się.</p>")
     const list=build.perks.flatMap((n,i)=>n?[T.cards[i]+" ×"+n]:[])
     main.append(list.join(" · ")||"Bez kart")
     if(mode===3)main.append(" • Doktorat wyklucza karty wskrzeszenia.")
     btn("Rozpocznij z buildem",()=>beginFlight(build.weapon,build),"wide gold")
     btn("Wróć",weapons)
    },"wide gold")
   }
   btn("✦ Rozwój ptaka • "+m.points+" pkt",()=>training(bird,weapons),"wide")
   if(m.levels.some(Boolean))main.append(bonuses(m.levels))
   btn("Wróć",flock)
  }
  function restore(run){
   if(!run)return null
   if(run.mode===3&&!run.doctorV2){
    run.max++;if(run.hp>0)run.hp++
    run.doctorV2=true
   }
   if(run.bird===21&&run.live?.flock?.ride>run.live.t&&!run.liftReady){
    run.liftReady=run.seconds+run.live.flock.ride-run.live.t+25
   }
   if(run.bird===11&&run.live){run.live.shield=0;run.live.brake=false;run.live.cage=false}
   if(run.spec!=null&&run.live){
    run.live.shots=[]
    delete run.live.charge
    delete run.live.lockId
   }
   delete run.spec
   return U.migrate(run)
  }









  function resume(){

   if(r.tab==="death")return death();
   if(r.tab==="event")return r.bird===13?next():event();
   if(r.tab==="shop")return r.bird===13?next():shop();
   if(r.tab==="draft"&&r.bird===13){
    if(!r.live)return next()
    r.tab="ready";save();return launch()
   }
   if(r.tab==="draft")return draft();
   if(r.tab==="passed")return passed();
   ready()
  }
  function laboratory(){
   const slots=2+2*r.patches[2],used=r.copies.reduce((a,b)=>a+b,0)
   page("<h2>Biuro projektowe</h2><p>"+r.parts+" części • maszyny "+used+"/"+slots+". Unik przenosi kolejną konstrukcję. Łącz cewkę z reaktorem, drona z wieżyczką lub generatorem.</p>")
   const effects=["Ostrzał • z dronem wybuchy","Do pięciu celów • z reaktorem linia wysokiego napięcia","Usuwa pociski • dron dostaje tarczę","Uzupełnia amunicję","Towarzyszy w locie i strzela","Wzmacnia pobliskie maszyny"]
   U.machines.forEach((name,i)=>{
    const n=r.projects[i],cost=4+n*2
    btn(name+" ×"+r.copies[i]+" • buduj za 5 części • "+effects[i],()=>{
     r.parts-=5;r.copies[i]++;r.projects[i]||=1;save();laboratory()
    },"wide").disabled=r.parts<5||used>=slots
    if(n)btn("Ulepsz wszystkie • "+name+" "+n+" → "+(n+1)+" • "+cost+" części",()=>{
     r.parts-=cost;r.projects[i]++;save();laboratory()
    },"wide").disabled=r.parts<cost
   })
   btn("Gotowe",ready)
  }
  function updateProject(){
   page("<h2>Aktualizacja • semestr "+r.semester+"</h2><p>Wybierz trwałą zmianę na ten lot.</p>")
   ;["Patch balansu • obrażenia urządzeń +10%","Optymalizacja • tempo +10%","Nowa funkcjonalność • +2 miejsca","Hotfix • +1 maks. ♥","Aktualizacja silnika • zasięg +10%"].forEach((name,i)=>{
    btn(name,()=>{
     r.patches[i]++;r.patchTerm=r.semester
     if(i===3){r.max++;r.hp++}
     save();ready()
    },"wide")
   })
  }
  function brickIntro(){
   const g=r.live?.bricks?r.live:null
   page(banner(r.semester,"TABLET SZPACZKI  •  "+((g?.round||0)+1)+" / 3","Rozbij sesję")+
    "<p>Wyceluj palcem lub myszą i puść, aby wystrzelić serię kulek. Pierwsza, która wróci na dół, ustawia wyrzutnię. Po salwie cegiełki schodzą o rząd. Jeśli dotrą do czerwonej linii, powtarzasz tylko tę planszę.</p>"+
    '<div class="termGrid">'+[["#69e7e0","NOT • Notatki","2 trafienia"],["#f4b655","KOLO • Kolokwium","4–6 trafień"],["#ff82b9","EGZ • Egzamin","8–10 trafień"],["#ff7862","LAB • Laboratorium","Wybuch obok"],["#83df87","LUZ • Przerwa","Zatrzymuje opadanie"],["#cb95ff","KSERO","Ładuje moc do pełna"]].map(([color,label,tip])=>'<div class="termRow"><b style="color:'+color+'">'+label+'</b><br>'+tip+'</div>').join("")+"</div>"+
    "<p>Włącz <b>Ksero</b> przed strzałem. Sześć kopii powtórzy tor pierwszej kulki. Trafienia ładują moc. Po trzech planszach wrócisz do Zaręby z zachowanym HP i ulepszeniami.</p>")
   btn(g?"▶ Wznów":"▶ Start",launchBricks,"gold")
   if(canExpand){fullButton=btn("⛶",expand);screenChanged()}
   btn("Menu",home)
   note("A/D lub strzałki • celowanie. Spacja • salwa. E • Ksero. P • pauza.")
  }
  function launchBricks(){
   const B=window.Bricks
   page('<div class="flightField volley"><canvas width="540" height="680" tabindex="-1" aria-label="Rozbij sesję"></canvas><div class="termKeys"></div></div>')
   s=r.live?.volley?r.live:B.board(r.semester,r.live?.bricks?r.live.round:0)
   delete r.live;delete r.backup
   const c=q("canvas"),ctx=c.getContext("2d"),field=q(".flightField"),bar=q(".termKeys")
   const serve=btn("Start",()=>control.launch=true,"gold",bar)
   const echo=btn("Ksero",()=>control.echo=true,"dishKey",bar)
   btn("Ⅱ Pauza",pause,"",bar)
   if(canExpand){fullButton=btn("⛶",expand,"termExpand",bar)}
   let id=null,prev=performance.now(),lag=0,elapsed=0
   function point(e){
    const b=c.getBoundingClientRect(),scale=Math.min(b.width/540,b.height/680)
    if(scale)B.aim(s,270+(e.clientX-b.left-b.width/2)/scale,340+(e.clientY-b.top-b.height/2)/scale)
   }
   field.onpointerdown=e=>{
    if(e.target.closest("button")||id!==null||s.status!=="serve")return
    id=e.pointerId;field.setPointerCapture(id);point(e)
   }
   field.onpointermove=e=>{if(e.pointerId===id||id===null&&e.pointerType==="mouse"&&e.target===c)point(e)}
   field.onpointerup=e=>{
    if(e.pointerId!==id)return
    point(e);id=null;control.launch=true
   }
   field.onpointercancel=field.onlostpointercapture=e=>{if(e.pointerId===id)id=null}
   clearGesture=()=>{id=null}
   active=true;c.focus({preventScroll:true});screenChanged()
   function loop(now){
    if(!active)return
    lag+=Math.min(.15,(now-prev)/1000);prev=now
    const axis=Number(pressed.has("ArrowRight")||pressed.has("KeyD"))-Number(pressed.has("ArrowLeft")||pressed.has("KeyA"))
    while(lag>=1/120){
     lag-=1/120
     const old=s.status
     if(old==="play"){r.seconds+=1/120;elapsed+=1/120}
     const result=B.advance(s,{axis,launch:control.launch,echo:control.echo})
     control.launch=control.echo=false
     if(result==="pass")return pass()
     if(old!==s.status||elapsed>=5){snapshot();elapsed=0}
    }
    serve.disabled=s.status==="play"
    serve.textContent=({serve:"Salwa",play:"W locie",retry:"Powtórz",clear:"Dalej"})[s.status]
    echo.disabled=s.status!=="serve"||s.charge<100
    echo.textContent=s.armed?"Ksero ✓":"Ksero"
    B.draw(ctx,s)
    raf=requestAnimationFrame(loop)
   }
   loop(prev)
  }
  function ready(){
   if(r.bird===15&&r.stage===5)return brickIntro()
   if(r.bird===18){
    r.projects??=[1,0,0,0,0,0];r.patches??=[0,0,0,0,0];r.parts??=5;r.copies??=r.projects.map(n=>n?1:0)
    if(!r.live&&r.patchTerm!==r.semester)return updateProject()
   }

   const st=T.stats(r),id=r.stage,group=r.groups[id-2]||[];
   const titles=["Ucieczka z wydziału","Operacja Dziekanat",...r.groups.map(a=>a.map(i=>T.foes[i]).join(" + ")),"Stratosfera","Zięba-Zaręba"];
   const hint=["Przetrwaj 75 s w sali • 5 fal. Zbieraj XP za pokonane przybory i wybieraj ulepszenia.","Wykonaj trzy misje. Leć za celownikiem. Od III semestru uważaj na dodatkowy remont.",...r.groups.map(a=>a.map(i=>T.attacks[i]).join(" • ")),"60 s do orbity. Trzymaj się nad papierami. Zielony pas chroni tylko przed papierami. Omijaj meteory i ostrzał boczny.","Po 5 s pęknie tarcza. Pokonaj Zarębę w trzech fazach."];
   if(r.bird===13)hint[0]="Przetrwaj 75 s. Masz 50 s. Stań na dobrym wyniku przez 0,4 s. Kolejne pytanie po 30 s przerwy."
   if(r.bird===19){titles[0]="Wioska na sawannie";hint[0]="Przetrwaj 5 fal przez 75 s. Nurkuj w kałużach. Paw po pokonaniu walczy po twojej stronie."}
   page(banner(r.semester,"SEMESTR "+r.semester+"　/　"+A.theme(r.semester)[0]+"　•　"+U.birds[r.bird][0],titles[id])+'<div class="termFaces"></div><p>'+hint[id]+'</p><p>'+weaponTitle()+" · ♥ "+r.hp+"/"+r.max+" · "+r.cash+" ECTS · Premia semestralna +"+T.semesterBonus(r)+"% obrażeń · HP wrogów ×"+(group.length||id===6?st.boss:st.hp).toFixed(2)+'</p>')
   if(!group.length&&id!==6)q(".termFaces").append(badge(r.bird,r.semester))
   for(const b of id===6?["art"]:group){const im=imgs[b===1&&(r.variants.absolute||r.semester>=5)?"absolute":b===2&&(r.variants.fire||r.semester>=5)?"fire":b];q(".termFaces").append(im)}
   if(r.bird===18&&!r.live)btn("Biuro projektowe • "+r.parts+" części",laboratory,"wide")
   if(r.bird===13&&r.semester>=4)main.append("Za dużo węgli daje o sobie znać • stały zasięg 50 px. ")
   if(r.bird===8)main.append("Spisywanie z neta • po 1,5 s bezruchu w walce każdy 1% paska daje +"+(r.semester===1?1:2*r.semester)+"% obrażeń na 10 s po ruszeniu. ")
   if(r.pet)main.append("Apple Pet • E lub Jabłko zużywa 30% ECTS. Odnowienie 5 s. ")
   if(r.bird===11)main.append("E • 5 marchewek daje 4 s burzy i +1 ♥. F • 10 daje 8 s nawałnicy i +2 ♥. Unik w burzy razi wrogów i usuwa pociski. Co 20 marchewek +1 maks. ♥. Na bossach ptak z Ełku dokłada marchewkę co 2 s. ")
   if(r.bird===15)main.append("Podleć do tabletu. Dotknij aplikacji lub użyj 1–3. 1 • szybki ogień bez kosztu. 2 • usuń pociski i włącz osłonę. 3 • pioruny. Wybierz trzy różne aplikacje, z przerwami do 9 s. Powtórka zaczyna serię od nowa. Turbo ×"+(r.semester+1)+" • tablet odnawia się co "+Math.max(2,7-r.semester)+" s. ")
   if(r.mode===3&&r.semester===1&&id===0)main.append("Przetrwaj ten etap, by zyskać +1 maks. ♥. ")
   if(r.mode===3&&r.semester===1&&id===1&&r.doctorHeart)main.append("Arena zaliczona • +1 maks. ♥. ")
   if(r.bird===10)main.append("Organy pobierają amunicję z dusz. Zbierz 30 i wykonaj unik, aby zagrać Requiem. ")
   if(r.bird===13)main.append("Każdy chleb wzmacnia ciosy i leczy 1 ♥ najwyżej raz na 12 s. Zbieraj chleb nawet przy pełnym magazynku. Auto, spacja lub Cios uruchamiają serię. Bez amunicji bijesz z połową siły. ")
   const bio=U.birds[r.bird]
   if(bio[5]&&!r.live){
    const quote=document.createElement("p");quote.textContent="„"+bio[5]+"”";main.append(quote)
   }
   if(r.semester>=4&&bio[4])main.append(r.semester>=5?" ✦ "+bio[4]:" ✦ Forma II")
   for(const n of [r.curse,r.anomaly])if(n>=0){const p=document.createElement("p");p.textContent="⚠ "+T.curses[n];main.append(p)}
   btn(r.live?"▶ Wznów lot":"▶ Start",launch,"gold")
   if(canExpand){fullButton=btn("⛶",expand);screenChanged()}
   btn("Indeks studenta",()=>indexPage(ready));btn("Menu",home);note(r.migrated?"Nowe zasady • wznowienie od początku etapu":r.quiz?"Kartkówka • dodatkowy ostrzał":mobile?"Dotknij lewej połowy ekranu i przeciągnij kciuk. Prawym wykonaj unik. Graj poziomo dla większej planszy.":"Ruch: WASD lub przeciąganie · Ogień: spacja lub mysz · Unik: Shift · Pauza: P")
  }
  function score(){
   const b={semester:r.semester,bosses:r.bosses,ects:r.ects,seconds:Math.floor(r.seconds),conditions:r.conditions,weapon:r.weapon,level:r.level};
   const a=state.best;
   if(!a||b.semester>a.semester||b.semester===a.semester&&(b.bosses>a.bosses||b.bosses===a.bosses&&(b.ects>a.ects||b.ects===a.ects&&b.seconds>a.seconds)))state.best=b;
   return b
  }
  function indexPage(back){
   const u=r.perks,w=r.weapon,slots=r.bird===13?"":[1,2,3].map(i=>U.labels[i]+" "+U.owned(r,i).length+"/"+U.limit(r,i)).join(" · ")
   const lines=U.owned(r).map(i=>'<div class="termRow tier'+U.tier(i)+'">'+U.rows[i][1]+" "+u[i]+"/"+U.max(r,i)+" · "+U.effect(r,i,u[i])+"</div>").join("")
   const dmg=(r.bird===13?U.punch(r):[5,32,12,4.6,3.8,11][w]*U.power(r)*U.multiplier(r)).toFixed(1)
   const delay=(U.interval(r)/U.rate(r)).toFixed(2)
   page('<i>INDEKS STUDENTA • S'+r.semester+'</i><h2>'+weaponTitle()+'</h2><p>♥ '+r.hp+'/'+r.max+' · '+r.cash+' ECTS · '+(r.bird===13?'🍞 '+(r.breadCount||0):r.xp+'/'+r.nextXP+' XP · awanse '+r.adv)+'</p><p>Obrażenia '+(r.bird===13?'ciosu ':'pocisku ')+dmg+' · średnio co '+delay+' s · lot '+Math.round(U.speed(r))+' px/s · unik '+(u[32]?"wyłączony":U.dash(r).toFixed(1)+' s')+' · magazynek '+(r.risks.includes(2)?"∞":U.ammo(r))+'</p><p>Pokonani '+r.total+' · bossowie '+r.bosses+'</p><p>'+evoHint()+'</p><i>'+slots+'</i>'+lines+'<p>'+[...U.active(r),...r.pen.map(i=>U.penalties[i]),...r.risks.map(i=>T.risks[i]),...[r.curse,r.anomaly].filter(i=>i>=0).map(i=>T.curses[i])].join(" • ")+'</p>')
   if(r.bird===13)main.append("Zasięg "+U.range(r)+" px • odrzut +"+U.knockback(r).toFixed(1)+" px • garda co "+U.guardDelay(r).toFixed(2)+" s. ")
   if(r.trainingStats)main.append(bonuses(r.trainingStats)+" • rezerwa po "+U.reload(r).toFixed(2)+" s. ")
   main.append(U.birds[r.bird][1]+" • ")
   main.append(U.birds[r.bird][0]+" • Krytyk ×2 • "+Math.round(U.crit(r)*100)+"% ")
   btn("Liczby obrażeń "+(state.hideNumbers?"○":"✓"),()=>{state.hideNumbers=!state.hideNumbers;save();indexPage(back)})
   btn("Wróć",back,"gold")
  }
  function weaponTitle(){
   if(r.bird===13)return U.gloves[r.weapon]+" • 🍞 "+(r.breadCount||0)
   const base=U.evolved(r)?U.names[r.weapon]:T.weapons[r.weapon]+" "+r.level+"/5"
   return base
  }
  function evoHint(){
   const w=r.weapon
   if(r.bird===13)return "Chleb wzmacnia siłę, tempo, odrzut, magazynek, gardę i unik. Zasięg rośnie do końca III semestru. Bez amunicji bijesz z połową siły."
   return U.names[w]+" • "+["przebijające serie","przyciąga wrogów","wybuch przy powrocie","wachlarz 9 kartek","eksplozje ognia","podwójna fala"][w]+" • "+(U.evolved(r)?"aktywna":"wymaga broni V i karty „"+T.cards[U.needs[w]]+"”")
  }
  function card(i){return U.labels[U.tier(i)]+" · "+T.cards[i]+" "+(r.perks[i]+1)+"/"+U.max(r,i)+" — "+U.effect(r,i)+(U.replace(r,i)?" • wymiana":"")}
  function acquire(i,finish,back){
   if(!U.replace(r,i)){if(U.upgrade(r,i))finish();else back();return}
   page("<h2>Wymiana</h2><p>"+card(i)+"</p><p>Wybierz kartę do oddania ze wszystkimi jej poziomami. Utrata wymaganej karty wyłącza ewolucję.</p>")
   for(const old of U.owned(r,U.tier(i)))btn("Oddaj "+T.cards[old]+" ×"+r.perks[old],()=>{if(U.upgrade(r,i,old))finish()},"wide")
   btn("Anuluj",back)
  }
  function pass(){
   window.Flight.award(info.profile?account?.username:null,[...(r.kills>=5?[2]:[]),...(r.stage===1?[3]:[]),...r.won.filter(n=>n<5).map(n=>[6,7,8,9,11][n]),...(r.stage===6&&r.loss===r.beforeLoss?[10]:[])])
   stop();delete r.live;delete r.backup
   if(r.bonus)T.credit(r,10);delete r.quiz;delete r.bonus
   if(r.stageLoss===r.loss)T.credit(r,5)
   const id=r.stage
   if(r.mode===3&&id===0&&r.semester===1&&!r.doctorHeart){
    r.doctorHeart=true;r.max++;r.hp++
   }else if(!(r.bird===15&&id===5)&&(r.mode<3||id>=2&&id<=4))r.hp=Math.min(r.max,r.hp+1)
   r.queue=[]
   if(r.bird!==13&&(id===1||id===4))r.queue.push("shop")
   if(r.bird!==13&&id===r.eventStage)r.queue.push("event")
   if(id===6)r.queue.push("passed")
   else r.stage++
   if(r.bird===11&&s.flock?.carrot)r.pantry=(r.pantry||0)+s.flock.carrot.n
   if(id===6&&r.semester>=5)return finish(true)
   score()
   const boss=id>=2&&id!==5
   if(U.due(r)){U.level(r);return choose(boss,"awans")}
   if(boss&&r.bird!==13)return choose(true,"nagroda")
   next()
  }
  function next(){
   r.tab=r.queue?.shift()||"ready"
   if(r.tab==="shop"){r.refresh=0;stock()}
   if(r.tab==="event")r.event=Math.floor(Math.random()*7)
   r.stageLoss=r.loss;save();resume()
  }
  function choose(epic,kind){
   r.tab="draft";r.kind=kind;r.epic=epic;r.options=U.draw(r,r.bird===18&&kind==="awans"?4:3,epic)
   r.offer=kind==="awans"&&r.live?T.pick([0,1,2,3,4,5].filter(i=>!r.risks.includes(i)&&(i!==2||r.max>1)),1)[0]:null
   save();draft()
  }
  function upgradeMenu(done,back,paid=false){
   const choices=U.eligible(r).filter(i=>r.perks[i])
   if(!choices.length)return
   btn("Ulepsz posiadaną kartę",()=>{
    page("<h2>Ulepsz kartę</h2><p>"+(paid?"Saldo • "+r.cash+" ECTS":"Zamiast nowej karty podnieś poziom jednej z posiadanych.")+" Kolejny poziom nie zajmuje miejsca.</p>")
    for(const i of choices){
     const cost=paid?U.price(r,U.tier(i)+1):0
     btn(card(i)+(paid?" • "+cost+" ECTS":""),()=>{
      if(r.cash<cost||!U.upgrade(r,i))return
      r.cash-=cost
      done()
     },"wide tier"+U.tier(i)).disabled=r.cash<cost
    }
    btn("Wróć",back)
   },"wide gold")
  }
  function draft(){
   page("<i>"+r.xp+" XP · "+r.cash+" ECTS</i><h2>"+(r.kind==="awans"?"Awans za XP":r.kind==="bonus"?"Wydarzenie":"Nagroda za walkę")+"</h2><p>"+evoHint()+"</p>")
   function done(){
    if(!r.live)return next()
    r.tab="ready";save();launch()
   }
   for(const i of r.options)btn(card(i),()=>acquire(i,done,draft),"wide tier"+U.tier(i))
   upgradeMenu(done,draft)
   if(r.bird===18&&r.kind==="awans"&&r.redraw!==r.semester)btn("Zmień zestaw • raz na semestr",()=>{
    r.redraw=r.semester;r.options=U.draw(r,4,r.epic);save();draft()
   })
   if(r.offer!=null)btn("⚠ "+T.risks[r.offer],()=>{T.risk(r,r.offer);done()},"wide warn")
   btn("Odrzuć • +4 ECTS",()=>{T.credit(r,4);done()})
   btn("Indeks",()=>indexPage(draft))
  }
  function stock(){
   const held=r.lock!=null&&U.eligible(r).includes(r.lock)?[r.lock]:[]
   r.bag=[...new Set([...held,...U.draw(r,5)])].slice(0,4)
   if(!held.length)delete r.lock
   r.black=r.mode!==3&&r.max>1&&Math.random()<.25?U.draw(r,5,true).find(i=>!r.bag.includes(i)&&U.tier(i)>=2):null
  }
  function shop(){
   const price=k=>U.price(r,k)
   page('<div class="market"><i>SEMESTR '+r.semester+'</i><h2>Sklepik<br>wydziałowy</h2><strong>'+r.cash+' ECTS　♥ '+r.hp+'/'+r.max+'</strong></div><p>'+weaponTitle()+" • "+evoHint()+'</p><div class="supplies"></div><div class="shelf"></div>')
   function pay(label,cost,fn){btn(label+" • "+cost+" ECTS",()=>{if(cost>r.cash)return;r.cash-=cost;fn();save();shop()},"",q(".supplies")).disabled=cost>r.cash}
   if(r.bird===9&&!r.apple)pay("Apple to miłość, Apple to życie",500,()=>{r.apple=true})
   if(r.hp<r.max)pay("Leczenie +1 ♥",price(0),()=>r.hp++)
   pay("Maks. HP +1",price(3),()=>{r.max++;r.hp++})
   if(r.bird===9){
    if(!r.pet)pay("Apple Pet • E • koszt strzału 30% ECTS",200,()=>r.pet=true)
    pay("Odrodzenie • zapas "+(r.spares||0),price(5),()=>r.spares=(r.spares||0)+1)
   }else if(!r.used&&!r.revive&&r.mode!==3)pay("Dodatkowe życie",price(5),()=>r.revive=true)
   if(r.level<5){
    const sale=r.bird===14&&r.repair!==r.semester
    pay(sale?"Broń +1 • −50%":"Broń +1",Math.ceil((price(1)+5*(r.level-1))*(sale?.5:1)),()=>{r.level++;r.repair=r.semester})
   }
   function buy(i,black){
    const cost=black?0:price(U.tier(i)+1)
    const slot=document.createElement("div");slot.className="stock";q(".shelf").append(slot)
    const offer=btn(card(i),()=>acquire(i,()=>{
     r.cash-=cost
     if(black){r.max--;r.hp=Math.min(r.hp,r.max);r.black=null}
     r.bag=r.bag.filter(v=>v!==i);if(r.lock===i)delete r.lock
     save();shop()
    },shop),"tier"+U.tier(i),slot)
    offer.disabled=black?r.max<=1:r.cash<cost
    const symbol=["✧","✦","✷","♛"][U.tier(i)]
    offer.innerHTML='<small>'+symbol+' '+U.labels[U.tier(i)]+'</small><strong>'+T.cards[i]+' '+(r.perks[i]+1)+'/'+U.max(r,i)+'</strong><span>'+U.effect(r,i)+(U.replace(r,i)?" • wymiana":"")+'</span><b>'+(black?"Czarny rynek · −1 maks. ♥":cost+" ECTS")+'</b>'
    return slot
   }
   for(const i of r.bag.filter(i=>U.eligible(r).includes(i))){
    const slot=buy(i,false)
    btn(r.lock===i?"🔒 Odblokuj":"Zachowaj ofertę",()=>{r.lock=r.lock===i?null:i;save();shop()},"hold",slot)
   }
   if(r.black!=null&&U.eligible(r).includes(r.black))buy(r.black,true)
   pay("Odśwież",price(6)+5*r.refresh,()=>{r.refresh++;stock()})
   upgradeMenu(()=>{save();shop()},shop,true)
   btn("Sprzedaj kartę",()=>{
    page("<h2>Sprzedaż</h2><p>Oddajesz wszystkie poziomy. Sprzedaż wymaganej karty wyłącza ewolucję.</p>")
    for(const i of U.owned(r)){
     const value=Math.floor([15,30,55,100][U.tier(i)]*.3*r.perks[i])
     btn("Sprzedaj "+T.cards[i]+" ×"+r.perks[i]+" • +"+value+" ECTS",()=>{U.remove(r,i);r.cash+=value;save();shop()},"wide")
    }
    btn("Wróć",shop)
   })
   btn("Indeks",()=>indexPage(shop));btn("Dalej • "+(r.bird===15&&r.stage===5?"Rozbij sesję":T.stages[r.stage]),next,"gold");btn("Zapisz i wyjdź",home)
  }
  function event(){
   const [title,a,b]=[
    ["Prowadzący nie przyszedł","Wracam • +2 ♥","Czekam • 60% na kartę, inaczej kartkówka"],
    ["Erasmus","Stypendium • +8 ECTS","Wyjazd • karta za 5 ECTS"],
    ["Pendrive z odpowiedziami","Oddaj • +20 XP","Otwórz • karta albo kartkówka"],
    ["Oferta starszego rocznika","Notatki • +30 XP","Kup wskazówkę • karta za 5 ECTS"],
    ["Stypendium rektora","Gotówka • +12 ECTS","Grant • +45 XP"],
    ["Weekend przed sesją","Sen • +2 ♥","Nauka • +40 XP"],
    ["Kontrola obecności","Podpisz • +10 XP","Zaryzykuj • karta albo kartkówka"]
   ][r.event]
   page("<i>MIĘDZY ZAJĘCIAMI</i><h2>"+title+"</h2><p>"+r.cash+" ECTS • ♥ "+r.hp+"/"+r.max+"</p>")
   btn(a,()=>{
    if([0,5].includes(r.event))r.hp=Math.min(r.max,r.hp+2)
    else if([1,4].includes(r.event))T.credit(r,r.event===1?8:12)
    else U.gainXP(r,r.event===6?10:r.event===2?20:30)
    next()
   },"wide")
   const paid=[1,3].includes(r.event)
   btn(b,()=>{
    if([4,5].includes(r.event)){U.gainXP(r,r.event===4?45:40);return next()}
    if(paid)r.cash-=5
    if(paid||Math.random()<.6)return choose(false,"bonus")
    r.quiz=true;next()
   },"wide").disabled=paid&&r.cash<5
   if(!r.event)btn("Dziekanat • kartkówka za 10 ECTS po etapie",()=>{r.quiz=true;r.bonus=true;next()})
  }
  function passed(){
   if(r.semester>=5)return finish(true)
   page('<div class="termHero"><i>SEMESTR '+r.semester+' ZALICZONY</i><h2>Zaliczone!</h2><p>'+record(score())+'</p></div><p>Kolejny semestr wymaga wyboru utrudnienia.</p>')
   function proceed(){
    r.picks??=T.pick(U.penalties.map((_,i)=>i).filter(i=>(i<6||i>=8||r.semester>=7)&&!r.pen.includes(i)),3)
    save();page("<h2>Wybierz utrudnienie</h2><p>Aktywne do końca lotu lub wymiany przy pięciu karach.</p>")
    function begin(i,old){
     r.pen=r.pen.filter(v=>v!==old);r.pen.push(i);delete r.picks
     r.semester++;r.hp=r.max;T.plan(r);save();ready()
    }
    for(const i of r.picks)btn(U.penalties[i],()=>{
     if(r.pen.length<5)return begin(i)
     page("<h2>Co zastąpić?</h2><p>"+U.penalties[i]+"</p>")
     for(const old of r.pen)btn(U.penalties[old],()=>begin(i,old),"wide")
     btn("Wróć",proceed)
    },"wide warn")
    btn("Wróć",passed)
   }
   btn("Semestr "+(r.semester+1),proceed,"gold")

   btn("Przerwa • wróć później",home);btn("Ranking",()=>ranking())
  }
  function finish(won=false){
   score()
   state.report={won,bird:r.bird,mode:r.mode,semester:r.semester,stage:r.stage,reason:won?"Kampania ukończona":r.reason||"Brak życia",
    weapon:weaponTitle(),gear:U.owned(r).map(i=>T.cards[i]+" ×"+r.perks[i]),
    stats:[["Czas lotu",time(r.seconds)],["Zdobyte ECTS",r.ects],["Pokonani łącznie",r.total],["W tym bossowie",r.bosses],
     ["Krytyki",r.critHits||0],["Najmocniejszy cios",Math.round(r.maxHit||0)],r.bird===10?["Zebrane dusze",r.souls||0]:["Zjedzone chleby",r.breadCount||0],["Najlepsza seria",r.bestCombo||0]]}
   const earned=r.bird===13?0:r.semester+(won?1:0)
   if(earned)mastery(r.bird).points+=earned
   state.report.earned=earned
   if(won){
    state.report.build={breadCount:r.breadCount||0,weapon:r.weapon,level:r.level,perks:r.perks.slice()}
    state.winners[r.bird]=state.report
   }
   const defeated=r.won||[]
   r=null;s=null;save()
   if(won)return finale(defeated)
   report()
  }
  function gallery(){
   page('<h2>Gablota zwycięzców</h2><p>Złotą ramkę zdobywa każdy ptak, którym ukończysz V semestr na tym urządzeniu.</p><div class="flock"></div>')
   for(const [id,d] of Object.entries(state.winners)){
    const b=btn(U.birds[id][0],()=>report(d),"birdChoice laureate",q(".flock"))
    b.append(badge(+id,5))
    b.append(d.legacy?"Lot archiwalny":"Raport zwycięstwa")
    b.disabled=!!d.legacy
   }
   btn("Wróć",home)
  }
  function finale(ids){
   page(`<section class="graduation">
    <svg viewBox="0 0 800 160" preserveAspectRatio="none" aria-hidden="true">
     <defs><pattern id="pbWindows" width="21" height="19" patternUnits="userSpaceOnUse"><rect width="21" height="19" fill="#221d2a"/><path fill="#fcb451" d="M3 3h12v10H3z" opacity=".65"/></pattern></defs>
     <path fill="url(#pbWindows)" stroke="#ffce76" d="M0 160V65h110V19h105v89h70V84h230v24h70V42h105v23h110v95Z"/>
     <path fill="#120f19" d="M0 145h297V81h206v64h297v15H0zM148 19V0h2v19z"/>
     <text x="400" y="106" text-anchor="middle" fill="#ffda91" font-size="12" letter-spacing="2">POLITECHNIKA BIAŁOSTOCKA</text>
     <path fill="#ffb253" d="M349 151v-32h30v32zm36 0v-32h30v32zm36 0v-32h30v32z"/>
    </svg>
    <div class="memories"></div><div class="coronation"></div>
    <div class="ending"><h2>SEMESTR V — ZALICZONY</h2>
    <p>Gratulacje! Udało Ci się przetrwać pięć semestrów.<br>Dalszy etap studiów nie został jeszcze odblokowany przez rzeczywistość.</p>
    <strong>Ciąg dalszy nastąpi…</strong></div></section>`)
   ids.forEach((id,i)=>{
    const im=imgs[id===5?"art":id===1?"absolute":id===2?"fire":id]
    im.alt=T.foes[id];im.style.animationDelay=(.7+i*.28)+"s"
    q(".memories").append(im)
   })
   q(".coronation").append(badge(state.report.bird,5))
   const ending=q(".ending")
   ending.onanimationend=e=>{if(e.animationName==="flightCredits"&&dlg.open&&ending.isConnected)report()}
   btn("Raport zwycięstwa",()=>report(),"gold")
  }
  function report(d=state.report){
   const head=U.birds[d.bird][0]+" · "+T.classes[d.mode]+" · Semestr "+d.semester
   const cause=T.stages[d.stage]+" • "+d.reason
   page('<article class="decree"><small>SESJA ROYALE　 /　 DZIEKANAT　 /　 RAPORT LOTU</small><h2>'+(d.won?"♛ Raport zwycięstwa":"Decyzja o skreśleniu<br>z listy studentów")+'</h2><b></b><p></p><div class="ledger"></div><strong></strong><div class="gear"></div></article>')
   q(".decree b").textContent=head;q(".decree p").textContent=d.won?cause:[cause,U.birds[d.bird][6]].filter(Boolean).join(" • ")
   for(const [name,value] of d.stats){
    const row=document.createElement("div");row.textContent=name+" · "+value;q(".ledger").append(row)
   }
   q(".decree strong").textContent=d.weapon;q(".gear").textContent=d.gear.join(" · ")
   if(d.earned&&d.bird!==13){
    const m=mastery(d.bird)
    btn("✦ Rozwój ptaka • +"+d.earned+" za lot • dostępne "+m.points,()=>training(d.bird,()=>report(d)),"wide")
   }
   if(d.won)main.append(d.bird===13?"Zwycięski trening możesz przenieść przy wyborze rękawic. ":"Zwycięski build znajdziesz po wybraniu tego ptaka na ekranie broni. ")
   btn("Pobierz raport PNG",()=>{
    const canvas=document.createElement("canvas");canvas.width=1080;canvas.height=1110+Math.ceil(d.gear.length/2)*49
    const c=canvas.getContext("2d"),h=canvas.height
    c.fillStyle="#f6e5bb";c.fillRect(0,0,1080,h);c.lineWidth=5;c.strokeStyle="#5c412a";c.strokeRect(22,22,1036,h-44)
    const write=(str,x,y,size,color="#30211e",width=950)=>{
     c.font="bold "+size+"px Georgia, serif";c.fillStyle=color;c.textAlign="center";c.fillText(str,x,y,width)
    }
    write("SESJA ROYALE   /   DZIEKANAT   /   RAPORT LOTU",540,93,26)
    c.save();c.translate(540,201);c.scale(3.2,3.2);A.bird(c,d.bird,-.04,d.semester);c.restore()
    if(d.won){write("Raport zwycięstwa",540,333,68);write("SEMESTR V — ZALICZONY",540,401,54,"#935414")}
    else{    write("Decyzja o skreśleniu",540,333,68);write("z listy studentów",540,401,65)}
    write(head,540,482,39);write(cause,540,538,34,"#963925")
    d.stats.forEach(([label,v],i)=>write(label+" · "+v,295+490*(i%2),648+Math.floor(i/2)*67,32,"#35271f",450))
    write(d.won?"Ciąg dalszy nastąpi…":U.birds[d.bird][6]||"",540,899,24,"#963925")
    write(d.weapon,540,952,37,"#953728")
    d.gear.forEach((v,i)=>write(v,295+490*(i%2),1020+Math.floor(i/2)*49,28,"#30211e",452))
    write("Z LOTU PTAKA   •   ARCHIWUM SESJI",540,h-59,22)
    const a=document.createElement("a");a.href=canvas.toDataURL("image/png");a.download=(d.won?"Raport-zwyciestwa-S":"Raport-lotu-S")+d.semester+".png";a.click()
   },"gold")
   if(!r)btn("Nowa kampania",setup);btn("Zakończ • menu",home)
  }
  function death(){
   if(r.used||r.mode===3)return finish()
   page("<i>PRZYCZYNA • "+r.reason+"</i><h2>"+(r.used||r.mode===3?"Skreślony z listy":"Wizyta w dziekanacie")+"</h2><p>"+record(score())+"</p>");
   function revive(repeat=false,credit=false){
    if(repeat){
     const old=r
     r=restore(JSON.parse(old.backup));r.reborn=old.reborn;r.seconds=old.seconds;r.loss=old.loss
     if(r.bird===13){
      r.max=Math.max(1,r.max+(old.mathGain||0)-(r.mathGain||0)-(old.mathLoss||0)+(r.mathLoss||0))
      r.mathGain=old.mathGain
      r.mathLoss=old.mathLoss;r.nextExam=old.nextExam;r.exam=old.exam
     }
    }
    if(credit){
     let n=2
     for(const i of U.owned(r))while(n&&r.perks[i]){
      if(r.perks[i]===1)U.remove(r,i)
      else{r.perks[i]--;if(i===6)r.max=Math.max(1,r.max-1)}
      n--
     }
     if(r.live){r.live.maxAmmo=U.ammo(r);r.live.ammo=Math.min(r.live.ammo,r.live.maxAmmo);r.live.shield=Math.min(r.live.shield,r.perks[4])}
    }
    r.used=true;r.conditions++;r.hp=repeat||credit?r.max:1;r.tab="ready";
    if(r.live){r.live.inv=3;r.live.heat=0}save();ready()
   }
   if(!r.used&&r.mode!==3){
    btn("Warunek • wróć z 1 ♥",()=>revive());
    if(r.perks.reduce((a,b)=>a+b)>=2)btn("Kredyt ECTS • pełne życie za 2 ulepszenia",()=>revive(false,true));
    if(r.backup)btn("Powtórz etap od początku",()=>revive(true))
   }
   btn("Zakończ lot",()=>finish(),"warn")
  }
 function pause(){
   if(!active)return;
   stop();snapshot();ready()
  }
  function launch(){
   if(r.bird===15&&r.stage===5)return launchBricks()
   page('<div class="flightField"><canvas width="800" height="500" tabindex="-1" aria-label="Arena lotu"></canvas><div id="termPad" hidden aria-hidden="true"><i></i></div><div class="termKeys"><button id="termAuto"></button><button id="termFire">Ogień</button><button id="termDash">Unik</button><button id="termPause">Ⅱ Pauza</button></div></div>');
   s=T.init(r);
   if(r.live){
    if(r.bird===13)r.live.maxAmmo=U.ammo(r)
    if(s.idx===0){r.live.width=s.width;r.live.height=s.height}
    Object.assign(s,r.live);s.shots=s.shots.map(b=>({...b,hit:new Set(b.hit)}));delete r.live
   }else{delete r.migrated;delete r.backup;r.backup=JSON.stringify(r)}
   s.hideNumbers=!!state.hideNumbers
   s.camera={x:T.clamp(s.p.x-400,0,s.width-800),y:T.clamp(s.p.y-250,0,s.height-500)}
   const c=q("canvas"),ctx=c.getContext("2d");c.focus({preventScroll:true});active=true;lastSaved=s.t;sound(660);
   const coords=e=>{const b=c.getBoundingClientRect(),scale=Math.min(b.width/800,b.height/500);
    return {x:400+(e.clientX-b.left-b.width/2)/scale+(s.camera?.x||0),y:250+(e.clientY-b.top-b.height/2)/scale+(s.camera?.y||0)}};
   const pad=q("#termPad"),knob=q("#termPad i"),toggle=q("#termAuto"),fire=q("#termFire");
   if(r.bird===13)fire.textContent="Cios"
   function showAuto(){
    toggle.textContent=auto?"Auto ✓":"Auto ✕";
    toggle.setAttribute("aria-pressed",String(auto));
    fire.hidden=auto
   }
   toggle.onclick=()=>{auto=!auto;showAuto()};
   showAuto();
   const field=q(".flightField")
   let stick=null,cursor=null
   function dropStick(){
    stick=null;pad.hidden=true;knob.style.transform=""
   }
   clearGesture=()=>{cursor=null;dropStick();reset()}
   if(canExpand){
    fullButton=btn("⛶",expand,"termExpand",q(".termKeys"))
    screenChanged()
   }
   function handle(e){
    if(touch.get(e.pointerId)==="aim"){cursor={clientX:e.clientX,clientY:e.clientY};return}
    if(stick?.id!==e.pointerId)return
    const dx=e.clientX-stick.x,dy=e.clientY-stick.y,len=Math.hypot(dx,dy)
    const radius=26,dead=3,scale=Math.min(1,radius/(len||1))
    // Slide the base along with long swipes so a short reversal is enough.
    stick.x+=dx*(1-scale);stick.y+=dy*(1-scale)
    stick.dx=len>dead?dx/len:0;stick.dy=len>dead?dy/len:0
    stick.power=Math.min(1,Math.max(0,(len-dead)/(radius-dead)))
    pad.style.transform="translate("+(stick.x-stick.left)+"px,"+(stick.y-stick.top)+"px)"
    knob.style.transform="translate("+dx*scale+"px,"+dy*scale+"px)"
   }
   function release(e){
    const type=touch.get(e.pointerId);touch.delete(e.pointerId)
    if(type==="aim")cursor=control.aim=null
    if(stick?.id===e.pointerId)dropStick()
   }
   field.onpointerdown=e=>{
    const button=e.target.closest("button")
    if(button&&button!==fire)return
    const tablet=s.flock?.pad
    if(r.bird===15&&tablet&&!button&&s.t>=tablet.ready&&Math.hypot(s.p.x-tablet.x,s.p.y-tablet.y)<=145){
     const pos=coords(e),dx=pos.x-tablet.x,dy=pos.y-tablet.y
     if(Math.abs(dx)<108&&Math.abs(dy)<=38){
      control.app=2+Math.floor((dx+36)/72);return
     }
    }
    const type=button===fire?"fire":e.pointerType==="mouse"?"aim":"move"
    if(type==="move"){
     const {left,top,width}=field.getBoundingClientRect()
     if(stick||e.clientX>left+width/2)return
     stick={id:e.pointerId,x:e.clientX,y:e.clientY,left,top}
     pad.hidden=false
    }
    field.setPointerCapture(e.pointerId);touch.set(e.pointerId,type)
    handle(e)
   }
   field.onpointermove=handle;field.oncontextmenu=e=>e.preventDefault()
   field.onlostpointercapture=field.onpointercancel=field.onpointerup=release
   if(r.perks[32]){q("#termDash").disabled=true;q("#termDash").textContent="Siatka"}
   const kitchen=r.bird===11?[5,10].map(cost=>btn(cost===5?"E • ⚡ 5":"F • ⛈ 10",()=>control.meal=cost,"dishKey",q(".termKeys"))):[]
   let pet
   if(r.pet)pet=btn("Jabłko",()=>control.dish=true,"dishKey",q(".termKeys"))
   const dash=q("#termDash")
   if(r.bird===21&&!r.perks[32])dash.textContent="Lina"
   if(r.bird===19&&!r.perks[32])dash.textContent="Nurkuj"
   dash.onpointerdown=e=>{control.dash=true;if(e&&r.bird===19){dash.setPointerCapture(e.pointerId);control.holding=true}}
   dash.onpointerup=dash.onpointercancel=dash.onlostpointercapture=()=>control.holding=false
   q("#termPause").onclick=pause;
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
    control.dashHeld=control.holding||keys("ShiftLeft","ShiftRight")
    control.aim=cursor?coords(cursor):null
    const automatic=auto&&T.canFire(s);
    control.fire=automatic||keys("Space")||control.aim||[...touch.values()].includes("fire");
    s.aim=control.aim;let dt=Math.min(.18,(now-prev)/1000);prev=now;
    if(s.stopFrame>0){
     const hold=Math.min(s.stopFrame,dt);dt-=hold;s.stopFrame-=hold
    }
    while(dt>0){
     const f=Math.min(1/90,dt),out=T.step(s,control,f);dt-=f;
     if(out==="pass"){sound(980,.42);return pass()}
     if(out==="death"){
      r.reason=s.reason;r.tab="death";score();snapshot();sound(60,.7);
      return death()
     }
     if(out==="level"){
      snapshot();sound(1100);return choose(false,"awans")
     }
    }
    if(s.t-lastSaved>=5){snapshot();lastSaved=s.t}
    if(r.loss>lastLoss){sound(82,.22);lastLoss=r.loss}
    if(s.t>beat){
     const n=s.ids[0]??(s.idx===6?6:5);
     sound([146,164,110,123,185,196,246][n]*[1,1.5,2,1.25][Math.floor(s.t*2)%4],.16);beat=s.t+.47-n*.018
    }
    kitchen.forEach((b,i)=>b.disabled=r.stormLeft>0||(r.pantry||0)<5*(i+1))
    if(pet){
     const left=Math.ceil((r.petReady||0)-r.seconds)
     pet.disabled=left>0||!r.cash
     const label=left>0?"Jabłko "+left+" s":"Jabłko −"+Math.ceil(r.cash*.3)
     if(pet.textContent!==label)pet.textContent=label
    }
    window.drawTerm(ctx,s,imgs);raf=requestAnimationFrame(loop)
   }
   loop(prev)
  }
  check()
 }
 return {open,unlock,access}
})();
