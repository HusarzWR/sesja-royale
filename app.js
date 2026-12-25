"use strict";

// Season data and shared interface helpers
const MILESTONES={
  "1":{"title":"⚡ BLACK START","text":"Rozruch systemu bez zasilania zewnętrznego."},
  "5":{"title":"🎮 TUTORIAL COMPLETED","text":"Teraz zaczyna się prawdziwa sesja."},
  "10":{"title":"🔥 ROZGRZEWKA","text":"To dopiero początek."},
  "15":{"title":"🌬️ MOC ZNAMIONOWA","text":"Wiatr 15 m/s. Turbina wreszcie daje z siebie wszystko."},
  "20":{"title":"☕ SPRAWNOŚĆ CARNOTA","text":"Straty energii są nieuniknione. Zwłaszcza na wykładach."},
  "21":{"title":"👶 2005 HERE","text":"Rocznik 2005 melduje gotowość."},
  "25":{"title":"☀️ WARUNKI STC","text":"25°C, 1000 W/m² i zero szans na takie warunki w rzeczywistości."},
  "27":{"title":"⚡ TRZY FAZY","text":"L1, L2, L3. Byle nie pomylić kolejności."},
  "30":{"title":"🎓 3.0 IS ENOUGH","text":"Zdane to zdane. Nie drąż tematu."},
  "33":{"title":"💻 MATRIX","text":"Follow the white rabbit."},
  "35":{"title":"🪫 NISKI SOC","text":"Stan naładowania studenta osiąga poziom krytyczny."},
  "40":{"title":"♨️ POMPA CIEPŁA","text":"COP powyżej 3. Średnia ocen niekoniecznie."},
  "41":{"title":"🏁 HALFWAY THERE","text":"Ponad połowa drogi za Tobą."},
  "42":{"title":"🌌 ODPOWIEDŹ NA WSZYSTKO","text":"The answer is 42."},
  "45":{"title":"🌤️ PROGNOZA PRODUKCJI PV","text":"Według symulacji miało być lepiej."},
  "48":{"title":"🌪️ GRANICA BETZA","text":"59,3% ankiety za Tobą. Turbina więcej nie wyciągnie."},
  "60":{"title":"🛡️ WETERAN","text":"Przetrwałeś już 60 starć. Mam nadzieję, że nie donosisz :)"},
  "66":{"title":"⚔️ EXECUTE ORDER 66","text":"Rozkaz wykonany."},
  "67":{"title":"🤷 SIX SEVEN","text":"Nie pytaj. Po prostu six seven."},
  "69":{"title":"😎 NICE","text":"Nice."},
  "77":{"title":"🍀 DRUGI TERMIN","text":"Tym razem musi się udać."},
  "78":{"title":"🎬 ENDGAME","text":"Jesteśmy w fazie końcowej."},
  "79":{"title":"🚗 POWER LIMIT","text":"Tyle co z Białegostoku do Grajewa."},
  "80":{"title":"🔥 FINAL BOSS","text":"Pozostało ostatnie starcie."}
};
const API="https://xpukolsfjypczycqzjjp.supabase.co/functions/v1/ascension";
const KEY="sr.release2.main.";
const CATEGORIES=[
  ["class","◆ Klasy gracza",10],
  ["general","⚡ Osiągnięcia ogólne",37],
  ["personal","✦ Osiągnięcia personalne",51],
  ["career","★ Kariera Arcade",9],
  ["time","◷ Osiągnięcia czasowe",3]
];
const TIERS=[
  "OPERATOR SYSTEMU",
  "SINGLE MODE",
  "DUAL MODE",
  "TRIPLE MODE",
  "MULTI-CORE SYSTEM",
  "ADVANCED MULTITASKING",
  "FULL SYSTEM INTEGRATION",
  "OVERDRIVE",
  "HYPERTHREADING",
  "TRANSCENDENCE",
  "ULTIMATE ASCENSION"
];
const NAMES=[
  "Angielka",
  "Askirka",
  "Ciężkowski",
  "Dudar",
  "Forenc",
  "Gagan",
  "Hołdyński",
  "Idźkowski",
  "Kusy",
  "Łukaszewicz",
  "Mońkos",
  "Nudamir",
  "Poskrobko",
  "Rusak",
  "Skibko",
  "Sobolewski",
  "Steckiewicz",
  "Świsłocka",
  "Zaręba",
  "Karateka"
];
const read=k=>{
  try{return JSON.parse(localStorage.getItem(KEY+k)||"null")}catch{return null}
};
const store=(k,v)=>{
  try{
    if(v===null)localStorage.removeItem(KEY+k);else localStorage.setItem(KEY+k,JSON.stringify(v))
  }catch{}
};
let account=read("account"),
  run=read("run"),
  pending=read("pending"),
  view="home",
  mode="guest",
  catalog=[],
  profile=null,
  result=null,
  best=null,
  worst=null,
  busy=false,
  error="",
  notice="",
  claimAfterAuth=false,
  filter="all",
  name="",
  password="",
  confirmation="",
  returnView="home",
  historical=false;
const root=document.getElementById("app");

function el(tag,props={},...children){
  const node=document.createElement(tag);
  for(const [k,v] of Object.entries(props)){
    if(v===undefined||v===null||v===false)continue;
    if(k==="class")node.className=v;else if(k==="text")node.textContent=v;else if(k==="style")Object.assign(node.style,v);else if(k.startsWith("on")&&typeof v==="function")node.addEventListener(k.slice(2).toLowerCase(),v);else if(k in node)node[k]=v;else node.setAttribute(k,String(v));
  }
  for(const c of children.flat(Infinity)){
    if(c===undefined||c===null||c===false)continue;
    node.append(c instanceof Node?c:document.createTextNode(String(c)))
  }
  return node
}
const div=(cls,...children)=>el("div",{class:cls},children),txt=(tag,s,cls)=>el(tag,{class:cls},s);
const button=(s,fn,variant="primary",opts={})=>el(
  "button",
  {
    type:"button",
    class:"button "+variant+" "+(opts.size||"lg")+(opts.class?" "+opts.class:""),
    disabled:opts.disabled||busy,
    onclick:fn,
    ...(opts.attrs||{})
  },
  s
);
const panel=(...children)=>el("section",{class:"panel"},children);
const kicker=s=>txt("div",s,"kicker");
const note=s=>txt("p",s,"note");
const heading=s=>txt("h3",s);
const progress=(v)=>div("progress",el("i",{style:{width:Math.max(0,Math.min(100,v))+"%"}}));
const metric=(n,l)=>div("",txt("b",n),txt("small",l));
const setRun=r=>{run=r;store("run",r)};
const setPending=p=>{pending=p;store("pending",p)};
const setAccount=a=>{account=a;store("account",a)};

function move(v){view=v;error="";notice="";render();window.scrollTo(0,0)}

function showError(s){
  error=s;
  render();
  requestAnimationFrame(()=>document.querySelector('[role="alert"]')?.scrollIntoView({block:"nearest"}))
}

// Network and session state

async function api(action,data={},token){
  let r;
  try{
    r=await fetch(
      API,
      {
        method:"POST",
        headers:{"Content-Type":"application/json",...(token?{Authorization:"Bearer "+token}:{})},
        body:JSON.stringify({action,...data}),
        signal:AbortSignal.timeout(25000)
      }
    )
  }catch{
    throw Error("Brak połączenia. Twoje lokalne odpowiedzi są zachowane. Spróbuj ponownie.")
  }
  let j;
  try{j=await r.json()}catch{throw Error("Serwer nie zwrócił poprawnej odpowiedzi. Spróbuj ponownie.")}
  if(!r.ok){
    const e=Error(j.error||"Błąd systemu. Spróbuj ponownie.");
    e.status=r.status;
    throw e
  }
  return j
}

async function task(fn){
  if(busy)return;
  busy=true;
  error="";
  render();
  try{await fn()}catch(e){showError(e.message||"Nieoczekiwany błąd.")}finally{busy=false;render()}
}

// Keep older server descriptions consistent with character 16.
function catalogLabel(value){
  const suffix={i:"",iego:"a",iemu:"owi",im:"em"};
  return value?.replace(/Steczkowsk(iego|iemu|im|i)\b/g,(_,ending)=>NAMES[16]+suffix[ending]);
}

async function loadCatalog(){
  try{
    const x=await api("catalog");
    catalog=x.catalog.map(item=>({
      ...item,
      title:catalogLabel(item.title),
      description:catalogLabel(item.description)
    }));
    render();
  }catch{
    showError("Nie udało się pobrać katalogu. Odśwież stronę, aby spróbować ponownie.")
  }
}

async function loadProfile(a){const p=await api("profile",{},a.token);profile=p;move("profile")}

function auth(v,claim=false,back="home"){
  name="";
  password="";
  confirmation="";
  claimAfterAuth=claim;
  returnView=back;
  move(v)
}

let linkVote=true;
function choose(m){linkVote=true;mode=m;move("choose")}

function arcade(){
  if(!account){auth("login");return}
  task(
    async()=>{
      try{await loadProfile(account)}catch(e){if(e.status===401){setAccount(null);auth("login")}else throw e}
    }
  )
}
let autoOpen=false,analysisOpen=false,autoAmount=10,autoStrategy="random",autoProtect=-1;

// Arcade tools

function resetClassicPanels(){
  autoOpen=false;
  analysisOpen=false;
  autoAmount=10;
  autoStrategy="random";
  autoProtect=-1
}

function classicStats(r){
  const B=Array(20).fill(0),W=B.slice(),N=B.slice(),T=Array(20).fill(""),pairs=new Map();
  r.answers.forEach(
    ([b,w],i)=>{
      const n=r.rounds[i].find(x=>x!==b&&x!==w);
      B[b]++;
      W[w]++;
      N[n]++;
      T[b]+="B";
      T[w]+="W";
      T[n]+="N";
      const a=[b,n,w];
      for(let j=0;j<3;j++)for(let k=j+1;k<3;k++){
        const x=a[j],y=a[k],key=Math.min(x,y)+"_"+Math.max(x,y),p=pairs.get(key)||[];
        p.push(x<y);
        pairs.set(key,p)
      }
    }
  );
  const repeated=[...pairs.values()].filter(p=>p.length===2),
    consistent=repeated.filter(p=>p[0]===p[1]).length,
    db=B.filter(x=>x>0).length,
    dw=W.filter(x=>x>0).length;
  const classes=[
    Math.max(...B)>=10,
    Math.max(...W)>=10,
    db>=18&&B.filter(x=>x>=2).length>=12,
    B.filter((x,i)=>x>=3&&W[i]>=3).length>=5,
    consistent>=51,
    db>=18&&dw>=18,
    B.filter((x,i)=>Math.abs(x-W[i])<=1).length>=10,
    B[14]>=6&&N[6]>=6&&W[18]>=6,
    T.filter(t=>t.includes("BWBW")||t.includes("WBWB")).length>=3,
    consistent>=48&&db>=15&&dw>=15
  ];
  return {B,W,N,consistent,repeated:repeated.length,classes}
}

function classicAnalysis(){
  if(run?.mode!=="arcade")return null;
  const s=classicStats(run),a=run.autoCount||0,idx=run.answers.length;
  return div(
    "classicTool",
    button(
      div("toolHeading",txt("b","⌁ ANALIZATOR SIECI"),txt("small",analysisOpen?"Zwiń −":"Rozwiń +")),
      ()=>{analysisOpen=!analysisOpen;render()},
      "outline",
      {class:"toolToggle",attrs:{"aria-expanded":String(analysisOpen)}}
    ),
    analysisOpen?div(
      "toolBody",
      div(
        "metrics",
        metric(s.repeated?(100*s.consistent/s.repeated).toFixed(1)+"%":"—","STABILNOŚĆ"),
        metric(s.consistent+"/"+s.repeated,"ZGODNE PARY"),
        metric(s.classes.filter(Boolean).length+"/10","PROGI KLAS")
      ),
      note(
        "Progi spełnione w bieżącym stanie, nie prognoza końcowego wyniku. Stabilizator uwzględnia również nieocenione postacie."
      ),
      div("analysisLegend",txt("span","POSTAĆ"),txt("span","BEST"),txt("span","N"),txt("span","WORST")),
      run.names.map(
        (n,i)=>{
          const b=s.B[i],m=s.N[i],w=s.W[i],total=b+m+w,remaining=run.rounds.slice(idx).filter(r=>r.includes(i)).length;
          return div(
            "analysisRow",
            div(
              "analysisNumbers",
              div("analysisName",portrait(i),div("",txt("b",n),txt("small",remaining+" pozostałych"))),
              txt("span",b,"bestText"),
              txt("span",m,"neutralText"),
              txt("span",w,"worstText")
            ),
            div(
              "analysisBar",
              ...[[b,"bestSeg"],[m,"neutralSeg"],[w,"worstSeg"]].map(
                ([v,c])=>el("i",{class:c,style:{width:(total?100*v/total:0)+"%"}})
              )
            )
          )
        }
      ),
      div(
        "analysisClasses",
        ...s.classes.map(
          (ok,i)=>txt("span",(ok?"✓ ":"○ ")+(catalog.find(c=>c.id==="C"+i)?.title||"C"+i),ok?"thresholdMet":"thresholdPending")
        )
      ),
      note("Ręczne: "+(idx-a)+" · automatyczne: "+a+" · pozostałe: "+(81-idx))
    ):null
  )
}

function autoPanel(){
  if(run?.mode!=="arcade")return null;
  const idx=run.answers.length,stop=idx<50?50:81,limit=Math.min(stop-idx,autoAmount===81?81-idx:autoAmount);
  let possible=0;
  for(let i=idx;i<idx+limit;i++){if(autoProtect>=0&&run.rounds[i].includes(autoProtect))break;possible++}
  const selectField=(label,value,opts,onchange)=>el(
    "label",
    {},
    label,
    el(
      "select",
      {class:"input autoSelect",value:String(value),onchange:e=>{onchange(e.target.value);render()}},
      opts.map(([v,t])=>el("option",{value:String(v),selected:String(v)===String(value)},t))
    )
  );
  return div(
    "classicTool",
    button(
      div("toolHeading",txt("b","⚡ AUTO-PILOT"),txt("small",autoOpen?"Zwiń −":"Rozwiń +")),
      ()=>{autoOpen=!autoOpen;render()},
      "outline",
      {class:"toolToggle",attrs:{"aria-expanded":String(autoOpen)}}
    ),
    autoOpen?div(
      "toolBody",
      note(
        "Wyłącznie Arcade Classic. Symulacja wyklucza osiągnięcia czasowe. ULTIMATE ASCENSION wymaga ręcznego przejścia."
      ),
      selectField(
        "Liczba starć",
        autoAmount,
        [[5,"5"],[10,"10"],[20,"20"],[81,"Wszystkie pozostałe (z przerwą na grafikę)"]],
        v=>autoAmount=Number(v)
      ),
      selectField(
        "Strategia",
        autoStrategy,
        [
          ["random","🎲 Chaos — losowo"],
          ["consistent","🧠 Logika — zgodność wcześniejszych ocen"],
          ["balanced","⚖️ Balans — wyrównywanie BEST i WORST"]
        ],
        v=>autoStrategy=v
      ),
      selectField(
        "Chroniona postać",
        autoProtect,
        [[-1,"Brak — symuluj wszystkie"],...run.names.map((n,i)=>[i,n])],
        v=>autoProtect=Number(v)
      ),
      note("Automat zatrzyma się przed starciem chronionej postaci i na ekranie 50/81."),
      div(
        "metrics",
        metric(possible,"SYMULACJA"),
        metric(idx+possible+"/81","PO SYMULACJI"),
        metric((run.autoCount||0)+possible,"AUTO ŁĄCZNIE")
      ),
      possible===0?note("Najbliższe starcie wymaga ręcznego wyboru lub zmiany ochrony."):null,
      best!==null||worst!==null?note("Niezatwierdzony ręczny wybór zostanie zastąpiony symulacją."):null,
      button(busy?"Symulowanie…":"Symuluj "+possible+" starć →",simulateClassic,"primary",{disabled:possible===0}),
      note("Do Weterana sesji potrzeba minimum 41 ręcznych starć.")
    ):null
  )
}

function simulateClassic(){
  if(!run||run.mode!=="arcade"||!account)return;
  const r=run;
  task(
    async()=>{
      const out=await api(
        "arcade_auto",
        {
          runId:r.runId,
          runToken:r.runToken,
          answers:r.answers,
          count:autoAmount,
          strategy:autoStrategy,
          protect:autoProtect<0?[]:[autoProtect]
        },
        account.token
      );
      setRun({...r,answers:out.answers,autoCount:out.autoCount});
      best=worst=null;
      await playStory(r,out.answers);
      const idx=run.answers.length;
      move(idx===81||(idx===50&&!run.checkpointSeen)?"checkpoint":"battle");
      notice="Zasymulowano "+out.simulated+" starć."+ (out.protectedStop?" Chroniona postać — przejmij sterowanie.":"");
      render()
    }
  )
}

function resumeClassic(){
  const r=run;
  task(
    async()=>{
      const out=await api("arcade_sync",{runId:r.runId,runToken:r.runToken},account.token);
      if(out.completed){
        result=out.result;
        mode="arcade";
        historical=false;
        setRun(null);
        move("report");
        return
      }
      const server=out.answers||[],local=r.answers||[],matches=server.every((a,i)=>local[i]&&a[0]===local[i][0]&&a[1]===local[i][1]);
      const answers=matches?local:server;
      setRun({
        ...r,
        answers,
        autoCount:out.autoCount,
        checkpointSeen:answers.length>50||answers.length===50&&r.checkpointSeen
      });
      mode="arcade";
      best=worst=null;
      historical=false;
      move(answers.length===81||(answers.length===50&&!run.checkpointSeen)?"checkpoint":"battle");
      if(!matches){notice="Odzyskano ostatni serwerowy zapis Auto-Pilota.";render()}
    }
  )
}


// Ballot lifecycle

function start(set){
  task(
    async()=>{
      if(mode==="arcade"&&!account){auth("login",false,"choose");return}
      const data=await api("start",{set,mode},mode==="arcade"?account.token:undefined);
      setRun({...data,set,mode,linkTo:mode==="guest"&&linkVote?account?.username:null,storyVersion:2,answers:[],autoCount:0,checkpointSeen:false});
      resetClassicPanels();
      result=null;
      best=null;
      worst=null;
      historical=false;
      move("battle")
    }
  )
}

function resume(){
  if(!run)return;
  if(run.mode==="arcade"&&!account){auth("login",false,"home");return}
  if(run.mode==="arcade"){resumeClassic();return}
  mode=run.mode;
  best=null;
  worst=null;
  historical=false;
  move(run.answers.length===81||(run.answers.length===50&&!run.checkpointSeen)?"checkpoint":"battle")
}

function roundTransition(n){
  if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  const overlay=div(
    "roundWarp warp"+(Math.floor(n/5)%5),
    div("warpLines"),
    div("warpTitle",txt("small","HIGH VOLTAGE"),txt("b","ROUND "+String(n).padStart(2,"0")))
  );
  overlay.setAttribute("aria-hidden","true");
  document.body.append(overlay);
  setTimeout(()=>overlay.remove(),620)
}

async function next(){
  if(evolutionFrame||!run||best===null||worst===null||best===worst)return;
  const before=run,answers=[...before.answers,[best,worst]];
  setRun({...before,answers});
  best=worst=null;
  const intervention=await playStory(before,answers)||((before.mode!=="guest"||before.storyVersion!==2)&&window.rectorEvent?.(answers.length));
  if([50,81].includes(answers.length))move("checkpoint");
 else{
    render();
    window.scrollTo(0,0);
    if(!intervention&&(answers.length+1)%5===0)roundTransition(answers.length+1);
  }
}
// Reconstruct the same evolution on resume without changing saved answers or rewards.
const BUTRYM_AVATAR="./assets/characters/gagan-butrym.webp";
const ABSOLUTE_AVATAR="./assets/characters/askirka-zero.webp";
const storyState=window.SRStory;
let evolutionFrame=false;

async function playStory(session,answers){
  const {events}=storyState(session,answers,session.answers.length);
  if(!events.length)return false;
  evolutionFrame=true;
  try{
    for(const {index,phase,shift,flight,rector} of events){
      if(rector){window.rectorEvent?.(index+1,true);continue;}
      if(flight){
        await window.Flight.play(session,null);
        continue;
      }
      if(shift){
        await window.LastShift.play(session,session.mode==="guest"?null:account?.username);
        continue;
      }
      if(phase){
        await window.askirkaScene("full",{user:session.mode==="guest"?null:account?.username});
        continue;
      }
      const pair=answers[index];
      const board=voteBoard(session.rounds[index],pair[0],pair[1],()=>{},answers.slice(0,index),session);
      board.inert=true;
      const title="Starcie "+(index+1)+" · Gagan";
      root.replaceChildren(div("shell",panel(kicker("EWOLUCJA • FORMA BUTRYMSKA"),heading(title),board)));
      window.scrollTo(0,0);
      await new Promise(resolve=>setTimeout(resolve,950));
      await showGaganFilm(false,title);
    }
  }catch(err){console.error("Przerywnik",err)}
 finally{evolutionFrame=false}
  return true;
}
// The server awards PA50. Playback never updates a run or unlocks rewards.
const GAGAN_FORM="PA50";

function hasGaganForm(report){
  return !!(report?.unlocked?.includes(GAGAN_FORM)||report?.newUnlocked?.includes(GAGAN_FORM));
}

function gaganReplay(){
  return button("▶ Butrymizacja Gagana",()=>showGaganFilm(true),"outline",{size:"sm"});
}

function showGaganFilm(preview=false,title=""){
  if(document.querySelector(".gaganFilm")||typeof HTMLDialogElement==="undefined")return;
  const video=el(
    "video",
    {
      poster:preview?BUTRYM_AVATAR:undefined,
      controls:true,
      playsInline:true,
      preload:"metadata",
      "aria-label":"Butrymizacja Gagana"
    }
  );
  const play=el("button",{type:"button",class:"button primary",onclick:start},"▶ Odtwórz z dźwiękiem");
  const message=el("span",{role:"status"});
  const exit=el("button",{type:"button",class:"button outline",onclick:()=>dialog.close()},preview?"Zamknij":"Pomiń");
  const dialog=el(
    "dialog",
    {class:"gaganFilm","aria-labelledby":"gaganTitle"},
    el("h2",{id:"gaganTitle"},"Butrymizacja Gagana"),
    title?txt("small",title):null,
    video,
    div("gaganControls",message,play,exit)
  );
  let introTimer;
  function start(){
    if(!dialog.open)return;
    play.hidden=true;
    video.play().catch(()=>{
   if(dialog.open&&!video.error&&video.paused)play.hidden=false;
  });
  }
  video.onplaying=()=>{play.hidden=true};
  video.onended=()=>{
    if(!preview)return dialog.close();
    play.textContent="↻ Odtwórz ponownie";
    play.hidden=false;
  };
  video.onerror=()=>{
    if(!dialog.open)return;
    message.textContent="Nie udało się wczytać filmu.";
    play.hidden=true;
    exit.textContent="Zamknij";
  };
  const closed=new Promise(resolve=>dialog.onclose=()=>{
    clearTimeout(introTimer);
    video.pause();
    video.removeAttribute("src");
    video.load();
    dialog.remove();
    resolve();
  });
  document.body.append(dialog);
  dialog.showModal();
  video.src="./assets/gagan-butrymizacja.mp4";
  if(!preview){
    play.hidden=true;
    introTimer=setTimeout(start,matchMedia("(prefers-reduced-motion: reduce)").matches?0:1850);
  }
  return closed;
}

// Reports and account actions

function infinite(){
  window.Infinite.open(account,pending,()=>{if(run?.mode==="guest")resume();else choose("guest")},()=>auth("login",false,"flight"))
}

function complete(){
  if(!run)return;
  const r=run;
  task(
    async()=>{
      const out=await api("finish",{runId:r.runId,runToken:r.runToken,answers:r.answers},r.mode==="arcade"?account?.token:undefined);
      result=out;
      mode=r.mode;
      historical=false;
      if(r.mode==="guest"){
        const progress=storyState(r,r.answers);
        window.Infinite.unlock(
          r,
          {fire:progress.transformed,absolute:progress.phase===2,soul:window.LastShift.form(r)==="soul"}
        );
        setPending({run:{runId:r.runId,runToken:r.runToken},result:out})
      }
      setRun(null);
      if(r.mode==="guest"&&account&&r.linkTo===account.username){
        try{await claim(account,pending)}
        catch(e){
          if(e.status===401){setAccount(null);profile=null}
          move("report");
          notice="Głos zapisany. Aby odblokować kampanię na innych urządzeniach, ponów zapis do profilu poniżej.";
          return
        }
      }
      move("report")
    }
  )
}

async function claim(a,p){
  await api("claim",{runId:p.run.runId,runToken:p.run.runToken},a.token);
  setPending(null)
}

function authenticate(e){
  e.preventDefault();
  task(
    async()=>{
      if(view==="register"&&password!==confirmation)throw Error("Hasła nie są identyczne.");
      const action=view;
      const a=await api(action,{username:name,password});
      profile=null;mission=null;bountyResult=null;leaderboard=null;
      setAccount(a);
      password="";
      confirmation="";
      if(claimAfterAuth&&pending){
        claimAfterAuth=false;
        try{await claim(a,pending)}catch(e){pendingReport();throw e}
      }
      if(returnView==="flight"){move("home");infinite();return}
      if(returnView==='leaderboard'){leaderboard=await api('leaderboard',{},a.token);move('leaderboard')}else await loadProfile(a)
    }
  )
}

function logout(){
  task(
    async()=>{
      try{if(account)await api("logout",{},account.token)}finally{
        setAccount(null);
        profile=null;
        mission=null;
        bountyResult=null;
        bBest=bWorst=null;
        password="";
        move("home")
      }
    }
  )
}

function pendingReport(){
  if(!pending)return;
  result=pending.result;
  mode="guest";
  historical=false;
  move("report")
}

function achievedFor(r){
  const ids=new Set([...(r?.unlocked||[]),...(r?.careerUnlocked||[])]);
  return catalog.filter(c=>ids.has(c.id))
}

function achievement(c,r,owned){
  let isNew=!!r&&(r.newUnlocked?.includes(c.id)||r.careerUnlocked?.includes(c.id));
  return el(
    "article",
    {class:"unlock"+(owned===false?" locked":"")},
    txt("span",owned===false?"◇":c.category==="class"?"◆":"✦"),
    div(
      "",
      txt("b",c.title),
      isNew?txt("span","NOWE W KOLEKCJI","tag"):null,
      txt("small",c.description),
      c.id===GAGAN_FORM&&(owned||hasGaganForm(r))?gaganReplay():null,
      owned&&profile?txt("small","Zdobyto "+(profile.unlocks.find(u=>u.achievement_id===c.id)?.times||1)+"×"):null
    )
  )
}

function statTable(counts){
  const sorted=[...counts].sort(
    (a,b)=>(2*b.best+b.neutral)/(b.best+b.neutral+b.worst)-(2*a.best+a.neutral)/(a.best+a.neutral+a.worst)
  );
  return el(
    "details",
    {class:"reportGroup"},
    txt("summary","Statystyki tego przejścia"),
    div(
      "tableWrap",
      el(
        "table",
        {},
        el("thead",{},el("tr",{},["Postać","BEST","N","WORST","%"].map(x=>txt("th",x)))),
        el(
          "tbody",
          {},
          sorted.map(
            c=>el(
              "tr",
              {},
              txt("td",NAMES[c.id]),
              txt("td",c.best),
              txt("td",c.neutral),
              txt("td",c.worst),
              txt("td",((2*c.best+c.neutral)/(2*(c.best+c.neutral+c.worst))*100).toFixed(1)+"%")
            )
          )
        )
      )
    )
  )
}

function report(){
  if(!result)return panel(heading("Brak raportu"),button("Menu główne",()=>move("home")));
  const r=result,
    achieved=achievedFor(r),
    classCount=(r.unlocked||[]).filter(id=>id.startsWith("C")).length,
    achievementCount=(r.unlocked||[]).filter(id=>!id.startsWith("C")).length+(r.careerUnlocked||[]).length;
  const save=mode==="guest"&&pending&&!historical?div(
    "reportGroup",
    heading("Z lotu ptaka na innym urządzeniu"),
    txt("p","W ciągu 7 dni przypisz głosowanie do konta. Na komputerze lub telefonie zaloguj się na to samo konto, aby grać bez powtórnego głosowania. Zapis rozpoczętego lotu pozostaje na tym urządzeniu."),
    account?button(
      "Zapisz do profilu "+account.username,
      ()=>task(async()=>{await claim(account,pending);await loadProfile(account)})
    ):button("Utwórz konto i zapisz wynik",()=>auth("register",true,"report")),
    !account?button("Mam już konto",()=>auth("login",true,"report"),"outline"):null
  ):null;
  return panel(
    kicker("FINAL REPORT / MISSION COMPLETE"),
    div(
      "checkpoint",
      txt("div","🏆","big"),
      heading(historical?"Raport historyczny":mode==="guest"?"Głosowanie zakończone":"Przejście Arcade zakończone"),
      !historical?txt(
        "p",
        mode==="guest"?"Oficjalny głos zapisany w rankingu.":"Zapisano progres Arcade. Bez wpływu na oficjalny ranking."
      ):null
    ),
    save,
    mode==="guest"&&!historical&&!pending&&account?note("Kampania odblokowana na koncie "+account.username+". Na innym urządzeniu wybierz Z lotu ptaka i zaloguj się. Rozpoczęty lot pozostaje na tym urządzeniu."):null,
    mode==="guest"&&!historical?button("🪶 Odblokowano • Z lotu ptaka — Kampania",infinite):null,
    div(
      "metrics",
      metric(achievementCount+"/100","OSIĄGNIĘCIA"),
      metric(classCount+"/10","KLASY"),
      metric(r.stability.toFixed(1)+"%","STABILNOŚĆ")
    ),
    div(
      "classTitle"+(classCount===10&&!r.assisted?" ultimate":""),
      classCount===10&&r.assisted?"WIELOZADANIOWY / AUTO-PILOT":TIERS[classCount]||TIERS[0],
      txt("small"," · "+classCount+"/10")
    ),
    mode==="arcade"&&Number.isInteger(r.autoCount)?div(
      "reportGroup",
      heading(r.assisted?"⚡ Sesja wspomagana":"Sesja ręczna"),
      div("metrics",metric(r.manualCount,"RĘCZNE"),metric(r.autoCount,"AUTO"),metric(r.manualCount>=41?"✓":"—","WETERAN")),
      r.assisted?note("Osiągnięcia czasowe wyłączone. Tytuł ULTIMATE ASCENSION wymaga pełnej sesji ręcznej."):null
    ):null,
    Number.isFinite(r.elapsedSeconds)?note("Czas przejścia: "+Math.floor(r.elapsedSeconds/60)+" min "+r.elapsedSeconds%60+" s"):null,
    mode==="arcade"&&r.newUnlocked?note(
      "Nowe w kolekcji: +"+(r.newUnlocked.filter(x=>!x.startsWith("C")).length+(r.careerUnlocked||[]).length)+" osiągnięć · +"+r.newUnlocked.filter(x=>x.startsWith("C")).length+" klas"
    ):null,
    mode==="arcade"&&account&&!historical?button("Zobacz zaktualizowaną kolekcję",()=>task(()=>loadProfile(account))):null,
    !catalog.length?note("Pobieranie katalogu osiągnięć…"):CATEGORIES.map(
      ([key,label,total])=>{
        const items=achieved.filter(c=>c.category===key);
        return el(
          "section",
          {class:"reportGroup"},
          div("groupHeader",heading(label),txt("span",items.length+"/"+total)),
          key==="class"&&items.length>1?note("WIELOZADANIOWY · "+items.length+"/10"):null,
          items.length?items.map(c=>achievement(c,r)):txt("p","Brak zdobytych osiągnięć w tej kategorii.","empty")
        )
      }
    ),
    r.counts?statTable(r.counts):null,
    window.A194.collection(mode==="guest"?null:account?.username),
    window.LastShift.collection(mode==="guest"?null:account?.username),
    window.Flight.collection(mode==="guest"?null:account?.username),
    button(historical?"Wróć do profilu":"Wróć do menu",()=>move(historical?"profile":"home"),"outline")
  )
}
let mission=null,bBest=null,bWorst=null,bountyResult=null,bountyHistory=false,bountySearch="";
const BOUNTY_PRIMARY=[
  18,
  18,
  18,
  9,
  9,
  9,
  13,
  13,
  13,
  7,
  7,
  7,
  8,
  8,
  8,
  4,
  4,
  4,
  2,
  2,
  2,
  17,
  17,
  17,
  0,
  0,
  0,
  15,
  15,
  15,
  3,
  3,
  3,
  5,
  5,
  5,
  10,
  10,
  10,
  11,
  11,
  11,
  16,
  6,
  12,
  1,
  14,
  14,
  19,
  19,
  5
];
const bountyFocus=id=>id==="PA47"?[14,6,16]:[BOUNTY_PRIMARY[Number(id.slice(2))]];
const bountyTitle=id=>catalog.find(c=>c.id===id)?.title||id;
const bountyRule=id=>{
  const c=catalog.find(c=>c.id===id);
  if(id==="PA34"||id==="PA43")return (c?.description||"Samodzielny lider")+" W Bounty Hunt wynik celu musi przewyższać maksymalny możliwy wynik każdej innej postaci po doliczeniu jej pominiętych starć.";
  return c?.description||"Spełnij warunek personalny."
};
// The same resolver serves voting, the analyser and Bounty Hunt.
// Retry unavailable files on the next page load; avoid a 404 per redraw.
const missingPortraits = new Set();
const warmedPortraits = new Set();

function portraitPaths(id, evolved) {
  const special = evolved && (id === 1 ? ABSOLUTE_AVATAR : id === 5 ? BUTRYM_AVATAR : null);
  const paths = [special, window.SR_PORTRAITS?.[id], "./assets/characters/domyslny_mezczyzna.webp"];
  return [...new Set(paths)].filter(path => path && !missingPortraits.has(path));
}

function warmRound(session, index) {
  if (navigator.connection?.saveData) return;
  for (const id of session.rounds[index] || []) {
    const path = portraitPaths(id,false)[0];
    if (!path || warmedPortraits.has(path)) continue;
    warmedPortraits.add(path);
    const img = new Image();
    img.fetchPriority = "low";
    img.src = path;
  }
}

function portrait(id, large = false, evolved = false, voting = false) {
  const paths = portraitPaths(id,evolved);
  const fallback = txt("span",(NAMES[id] || "?").slice(0,2).toUpperCase(),"portraitFallback");
  const box = div("portrait" + (large ? " portraitLarge" : ""),fallback);
  if (!paths.length) return box;
  const img = el("img", {alt:"", loading:voting ? "eager" : "lazy", decoding:"async"});
  img.hidden = true;
  fallback.hidden = true;
  img.onload = () => { img.hidden = false; };
  img.onerror = () => {
    if (navigator.onLine) missingPortraits.add(img.getAttribute("src"));
    if (paths.length) img.src = paths.shift();
    else {
      img.remove();
      fallback.hidden = false;
    }
  };
  box.append(img);
  img.src = paths.shift();
  if (img.complete && img.naturalWidth) img.hidden = false;
  return box;
}


// Voting cards and feedback

function votePair(b,w,id,role){
  if(role==="best"){return [b===id?null:id,w===id?null:w]}
  return [b===id?null:b,w===id?null:id]
}
let visualVote=null;
const energyColors=[
  "#d9b66d",
  "#66d7ff",
  "#c17aff",
  "#ff9865",
  "#83caff",
  "#e8bcff",
  "#ffc56b",
  "#79c6ff",
  "#e1aaff",
  "#a0dfff",
  "#f5b86b",
  "#bc83ff",
  "#81e6cb",
  "#62efac",
  "#83bfff",
  "#ffd16a",
  "#d7aaff",
  "#ff9fc9",
  "#a6e5ff",
  "#f9bd77"
];
// Cumulative WORST picks for this character, including the current preview once.
const worstVerdicts=[
  [30,"NIE ZALICZONO"],
  [20,"BRAK ECTS"],
  [15,"WARUNEK"],
  [15,"SKREŚLONY Z LISTY"],
  [10,"DO ZOBACZENIA ZA ROK"],
  [5,"NIE OPA"],
  [4,"DECYZJA DZIEKANA"],
  [1,"REKTOR OSOBIŚCIE"]
];

function worstVerdict(roll=Math.random()*100){
  for(const [weight,label] of worstVerdicts){
  if(roll<weight)return label;
  roll-=weight;
 }
}
// Only a fresh WORST selection can replace the stamp with a personal effect.

function personalWorst(id){
  if((id!==1&&id!==4)||Math.random()>=.02)return null;
  if(id===1)return div("deportation",div("vortex"),div("fallingPortrait",portrait(id,true)),txt("b","DEPORTACJA"));
  return div(
    "xpErrors",
    ["C.exe","MATLAB","Forenc.exe"].map(
      title=>
  div("xpDialog",txt("b",title),div("xpMessage",txt("i","×"),txt("span","Błąd 2.0")),txt("small","OK"))
    )
  );
}

function worstEffect(id,count,hit,evolved){
  const special=hit&&id===1&&evolved?div("reactorFailure",txt("b","☢"),txt("span","AWARIA REAKTORA")):hit?personalWorst(id):null;
  const label=hit&&!special?worstVerdict():"";
  return el(
    "div",
    {class:"verdictFX","aria-hidden":"true"},
    div("shattered"),
    count>=3?div("redBolts"):null,
    count>=5?div("crtNoise",div("crtRed",portrait(id,true,evolved)),div("crtCyan",portrait(id,true,evolved))):null,
    count>=8?div("demonGaze",el("i"),el("i")):null,
    hit?div("verdictFlash"):null,
    special||(label?div("gradeStamp",txt("b","2.0"),txt("span",label,label.length>15?"longVerdict":"")):null)
  );
}
const POWER_ICONS=["💧","⚡","⚡","💥","01","🔥","⚡","✨","✦","✦","⚙️","✦","⚡","🍃",")))","⚡","✴","🫧","⚙️","👊"];

function bestEffect(id,absolute,evolved,special,variant){
  if(absolute&&visualVote?.id===1)return div("atomicPower",el("i"),el("i"),el("i"));
  return div(
    "powerRings",
    el("i"),
    el("i"),
    el("i"),
    visualVote?.id===id&&visualVote.role==="best"?variant?special.power(variant):el(
      "div",
      {class:"comicPower","aria-hidden":"true"},
      el("img",{class:"drawnPower",src:evolved?"./powers/butrym-engine.svg":"./powers/power-"+id+".svg?v="+(id===16?"10":"9"),alt:""}),
      el("span",{class:"powerSatellite a"},POWER_ICONS[id]),
      el("span",{class:"powerSatellite b"},POWER_ICONS[id])
    ):null
  );
}

function voteBoard(round,b,w,change,answers,session){
  const ranked=session.mode==="guest";
  const {phase,transformed}=storyState(session,answers);
  const worstCount=w===null?0:1+answers.filter(pair=>pair[1]===w).length;
  const worstHit=w!==null&&visualVote?.role==="worst"&&visualVote.id===w;
  const complete=b!==null&&w!==null&&b!==w;
  const select=(id,role)=>{
    if(busy||evolutionFrame)return;
    const focusKey=role+"-"+id;
    visualVote={id,role,complete:!complete};
    change(...votePair(b,w,id,role));
    visualVote=null;
    if(document.activeElement===document.body)document.querySelector('[data-vote="'+focusKey+'"]')?.focus({preventScroll:true})
  };
  const roleButton=(id,role,selected)=>el(
    "button",
    {
      type:"button",
      class:"voteRole voteRole-"+role+(selected?" isSelected":""),
      disabled:busy,
      "aria-pressed":String(selected),
      "aria-label":(role==="best"?"BEST, ":"WORST, ")+NAMES[id],
      "data-vote":role+"-"+id,
      onclick:()=>select(id,role)
    },
    role==="best"?"BEST":"WORST"
  );
  return div(
    "voteBoard"+(ranked?" rankedBoard":"")+(complete?" circuitReady":"")+(complete&&visualVote?.complete?" circuitPulse":""),
    !ranked&&worstHit&&worstCount>=10?el("div",{class:"academicDoom","aria-hidden":"true"},txt("b","AKADEMICKA APOKALIPSA")):null,
    div(
      "voteLegend",
      div("voteLegendBest",txt("b","+ BEST"),txt("small","Najbardziej lubię")),
      div("voteLegendWorst",txt("b","WORST −"),txt("small","Najmniej lubię"))
    ),
    el(
      "div",
      {class:"voteGrid",role:"group","aria-label":"Wybierz BEST i WORST spośród trzech postaci"},
      round.map(
        id=>{
          const state=id===b?"best":id===w?"worst":complete?"neutral":"idle";
          const absolute=id===1&&phase===2;
          const evolved=id===5&&transformed;
          const special=id===18?window.Flight:id===0?window.LastShift:null;
          const variant=special?.form(session);
          const status=state==="best"?"✓ BEST":state==="worst"?"✓ WORST":state==="neutral"?"NEUTRAL":"WYBIERZ";
          return el(
            "article",
            {
              class:"voteCard voteCard-"+state+(evolved?" butrym":absolute?" absolute":"")+(visualVote?.id===id&&state===visualVote.role?" energyHit":""),
              "data-energy":String(id),
              "aria-label":NAMES[id]+" — "+status
            },
            div(
              "energyPortrait",
              portrait(id,true,evolved||absolute,true),
              state==="best"?bestEffect(id,absolute,evolved,special,variant):state==="worst"?worstEffect(id,ranked?1:worstCount,worstHit,evolved||absolute):null
            ),
            txt("b",absolute?"ABSOLUTE ASKIRKA":evolved?"Gagan · forma butrymska":NAMES[id],"voteName"),
            txt("span",status,"voteStatus"),
            div("voteActions",roleButton(id,"best",id===b),roleButton(id,"worst",id===w))
          )
        }
      )
    ),
    el(
      "p",
      {class:"voteHint",role:"status","aria-live":"polite"},
      complete?"Gotowe — trzecia postać pozostaje neutralna.":b!==null?"Wybierz WORST.":w!==null?"Wybierz BEST.":"Wybierz BEST i WORST na dwóch różnych kartach."
    )
  )
}

// Bounty Hunt

function openBounty(){
  if(!account){auth("login");return}
  task(async()=>{profile=await api("profile",{},account.token);move("bounty")})
}

function bountyNav(){
  return button("‹ Profil Arcade",()=>task(()=>loadProfile(account)),"ghost")
}

function bountyStart(id){
  task(
    async()=>{
      mission=await api("bounty_start",{targetId:id},account.token);
      bBest=bWorst=null;
      bountyHistory=false;
      move(mission.answers.length===25?"bountySubmit":"bountyBattle")
    }
  )
}

function bountyResume(){
  task(
    async()=>{
      mission=await api("bounty_resume",{},account.token);
      bBest=bWorst=null;
      bountyHistory=false;
      move(mission.answers.length===25?"bountySubmit":"bountyBattle")
    }
  )
}

function bountyNext(){
  if(!mission||bBest===null||bWorst===null||bBest===bWorst)return;
  const answers=[...mission.answers,[bBest,bWorst]];
  task(
    async()=>{
      await api("bounty_save",{missionId:mission.missionId,answers},account.token);
      const before=mission;
      mission={...before,answers};
      bBest=bWorst=null;
      if(!await playStory(before,answers))window.rectorEvent?.();
      if(answers.length===25)move("bountySubmit");else{render();window.scrollTo(0,0)}
    }
  )
}

function bountyFinish(){
  if(!mission)return;
  task(
    async()=>{
      bountyResult=await api("bounty_finish",{missionId:mission.missionId,answers:mission.answers},account.token);
      mission=null;
      bountyHistory=false;
      move("bountyReport")
    }
  )
}

function bountyAbandon(){
  const id=mission?.missionId||profile?.bounty?.active?.id;
  if(!id)return;
  task(
    async()=>{
      await api("bounty_abandon",{missionId:id},account.token);
      mission=null;
      bBest=bWorst=null;
      profile=await api("profile",{},account.token);
      move("bounty")
    }
  )
}

function bountyBoard(){
  if(!profile)return panel(heading("Zaloguj się do Arcade"),button("Menu",()=>move("home")));
  const b=profile.bounty||{eligible:false,completed:0,successful:0,abandoned:0,history:[]},
    owned=new Set(profile.unlocks.map(u=>u.achievement_id)),
    personal=catalog.filter(c=>c.category==="personal"),
    remaining=personal.filter(c=>!owned.has(c.id)),
    done=personal.length-remaining.length;
  const filterList=()=>{
    const q=bountySearch.trim().toLocaleLowerCase("pl");
    return remaining.filter(
      c=>!q||[c.title,c.description,...bountyFocus(c.id).map(i=>NAMES[i])].join(" ").toLocaleLowerCase("pl").includes(q)
    )
  };
  const contracts=div("contractList");
  function fill(){
    contracts.replaceChildren(
      ...filterList().map(
        c=>div(
          "contract",
          div(
            "contractHeading",
            ...bountyFocus(c.id).map(id=>portrait(id,true)),
            div("contractText",txt("b",c.title),txt("small",bountyFocus(c.id).map(i=>NAMES[i]).join(" · ")))
          ),
          txt("p",bountyRule(c.id),"contractRule"),
          button("Wybierz cel →",()=>{bountySelected=c.id;move("bountyDetails")},"outline",{disabled:!b.eligible||!!b.active})
        )
      )
    );
    if(!contracts.childNodes.length)contracts.append(
      note(remaining.length?"Brak pasujących kontraktów.":"Wszystkie osiągnięcia personalne są już w kolekcji.")
    )
  }
  fill();
  return panel(
    bountyNav(),
    kicker("ARCADE / PERSONAL CHALLENGE"),
    heading("🎯 Bounty Hunt"),
    note("25 starć · minimum 75% stabilności · jeden wybrany cel. Bez wpływu na oficjalny ranking."),
    div(
      "metrics",
      metric(done+"/51","PERSONALNE"),
      metric(b.successful||0,"UDANE MISJE"),
      metric(b.completed?Math.round(100*b.successful/b.completed)+"%":"—","SKUTECZNOŚĆ")
    ),
    progress(done/51*100),
    !b.eligible?div(
      "milestone",
      txt("b","TRYB ZABLOKOWANY"),
      txt("small","Ukończ jedno pełne przejście Arcade Classic. Głosowanie gościa nie wystarcza."),
      button("Rozpocznij Arcade Classic",()=>choose("arcade"))
    ):null,
    b.active?div(
      "milestone",
      txt("b","AKTYWNA MISJA"),
      txt("small",bountyTitle(b.active.targetId)+" · "+b.active.answered+"/25"),
      button("Wznów misję",bountyResume),
      button("Porzuć misję…",()=>{mission=null;move("bountyAbandon")},"outline")
    ):null,
    heading("Wybierz niezdobyty cel"),
    el(
      "input",
      {
        class:"input bountySearch",
        type:"search",
        value:bountySearch,
        placeholder:"Szukaj po postaci lub osiągnięciu…",
        oninput:e=>{bountySearch=e.target.value;fill()}
      }
    ),
    contracts,
    heading("Historia Bounty Hunt"),
    note("Zakończone: "+b.completed+" · udane: "+b.successful+" · porzucone: "+b.abandoned),
    (b.history||[]).length?(b.history||[]).map(
      h=>div(
        "history",
        txt(
          "span",
          new Date(h.completed_at).toLocaleString("pl-PL",{timeZone:"Europe/Warsaw",dateStyle:"short",timeStyle:"short"})+" · "+bountyTitle(h.target_id)
        ),
        txt("small",h.status==="abandoned"?"Porzucono":h.result?.success?"✓ Misja udana":"✕ Misja nieudana"),
        h.result?button("Zobacz raport",()=>{bountyResult=h.result;bountyHistory=true;move("bountyReport")},"outline",{size:"sm"}):null
      )
    ):note("Brak historii misji."),
    bountyNav()
  )
}
let bountySelected=null;

function bountyDetails(){
  const c=catalog.find(x=>x.id===bountySelected);
  if(!c)return panel(note("Wybierz cel ponownie."),button("Tablica kontraktów",openBounty));
  return panel(
    button("‹ Tablica kontraktów",openBounty,"ghost"),
    kicker("BOUNTY / BRIEFING"),
    div(
      "contractHeading",
      ...bountyFocus(c.id).map(id=>portrait(id,true)),
      div("contractText",heading(c.title),txt("small",bountyFocus(c.id).map(i=>NAMES[i]).join(" · ")))
    ),
    div("metrics",metric(25,"STARCIA"),metric("75%","STABILNOŚĆ"),metric(1,"NAGRODA")),
    heading("Cel misji"),
    txt("p",bountyRule(c.id)),
    note(
      "Zachowaj zgodność ocen powtarzanych par. Postęp jest zapisywany po każdym zatwierdzonym starciu. Nie zobaczysz liczników ocen przed zakończeniem."
    ),
    button("Rozpocznij polowanie",()=>bountyStart(c.id)),
    button("Wróć",openBounty,"outline")
  )
}

function bountyBattle(){
  if(!mission)return panel(note("Wznów aktywną misję."),button("Wznów",bountyResume));
  const idx=mission.answers.length,round=mission.rounds[idx];
  if(!round)return panel(note("Misja gotowa do weryfikacji."),button("Zobacz raport",bountyFinish));
  return panel(
    kicker("BOUNTY HUNT / ZESTAW "+mission.set),
    div(
      "missionStrip",
      txt("b",bountyTitle(mission.targetId)),
      txt("small","Cel: osiągnięcie personalne · "+mission.required+"/"+mission.pairCount+" zgodnych par")
    ),
    div("progressHead",heading("Starcie "+(idx+1)+" / 25"),txt("span",Math.round(idx/25*100)+"%")),
    progress(idx/25*100),
    voteBoard(round,bBest,bWorst,(b,w)=>{bBest=b;bWorst=w;render()},mission.answers,mission),
    button(busy?"Zapisywanie…":"Zatwierdź i kontynuuj →",bountyNext,"primary",{disabled:bBest===null||bWorst===null}),
    note("Zapisane starcia: "+idx+"/25 · dostępne również na innym urządzeniu."),
    button("Zapisane odpowiedzi i wyjdź",openBounty,"ghost"),
    button("Porzuć misję…",()=>move("bountyAbandon"),"ghost")
  )
}

function bountyReport(){
  const r=bountyResult;
  if(!r)return panel(button("Tablica kontraktów",openBounty));
  const won=!!r.newUnlocked?.includes(r.targetId),c=catalog.find(x=>x.id===r.targetId),failed=[];
  if(!r.goalPassed)failed.push("Warunek personalny nie został spełniony.");
  if(!r.stabilityPassed)failed.push("Brakuje "+Math.max(0,r.required-r.consistent)+" zgodnych par.");
  return panel(
    kicker("BOUNTY HUNT / FINAL REPORT"),
    div(
      "bountyResult "+(r.success?"win":"fail"),
      txt("div",r.success?"🏆":"⚠","big"),
      heading(r.success?"BOUNTY COMPLETE":"BOUNTY FAILED"),
      txt("p",bountyTitle(r.targetId))
    ),
    div(
      "metrics",
      metric(r.goalPassed?"✓":"✕","CEL GŁÓWNY"),
      metric(r.consistent+"/"+r.pairCount,"ZGODNE PARY"),
      metric(r.stability.toFixed(1)+"%","STABILNOŚĆ")
    ),
    div(
      "reportGroup",
      heading("Weryfikacja"),
      txt("p",bountyRule(r.targetId)),
      note("Wymagane: "+r.required+" zgodnych par · uzyskane: "+r.consistent),
      progress(r.stability),
      r.dominance?note(
        r.dominance.kind+": wynik celu "+r.dominance.target+" · maksymalny możliwy wynik rywala "+r.dominance.maxOtherPotential
      ):null,
      ...(r.focus||[]).map(
        x=>div(
          "focusResult",
          portrait(x.id,true),
          div(
            "contractText",
            txt("b",NAMES[x.id]||x.name),
            txt("small","BEST "+x.best+" · neutralne "+x.neutral+" · WORST "+x.worst),
            txt("small","Sekwencja: "+x.sequence,"sequence")
          )
        )
      )
    ),
    r.success&&r.targetId===GAGAN_FORM?gaganReplay():null,
    r.success?div(
      "milestone",
      txt("b",won?"OSIĄGNIĘCIE ODBLOKOWANE":"CEL SPEŁNIONY"),
      txt("small",won?c?.title||r.targetId:"To osiągnięcie było już w kolekcji. Nie naliczono go ponownie.")
    ):div("reportGroup failMessage",heading("Co poszło nie tak?"),...failed.map(x=>txt("p",x))),
    (r.careerUnlocked||[]).length?div(
      "reportGroup",
      heading("Nagrody za stan kolekcji"),
      ...(r.careerUnlocked||[]).map(id=>txt("p",bountyTitle(id))),
      note("Oddzielne od nagrody za misję.")
    ):null,
    Number.isFinite(r.elapsedSeconds)?note("Czas misji: "+Math.floor(r.elapsedSeconds/60)+" min "+r.elapsedSeconds%60+" s"):null,
    !r.success&&!bountyHistory?button("Spróbuj ponownie",()=>bountyStart(r.targetId)):null,
    button("Wróć do tablicy kontraktów",openBounty,"outline"),
    bountyNav()
  )
}

function bountySummary(){
  const b=profile?.bounty;
  if(!b)return null;
  return div(
    "bountyCard",
    kicker("ARCADE / TRYB DODATKOWY"),
    heading("🎯 Bounty Hunt"),
    txt("p","25 starć · jedno niezdobyte osiągnięcie personalne."),
    b.eligible?note(
      "Udane: "+b.successful+" / "+b.completed+" zakończonych · "+(b.active?"aktywna misja "+b.active.answered+"/25":"brak aktywnej misji")
    ):note("Odblokuj po pierwszym pełnym przejściu Arcade Classic."),
    button(b.active?"Otwórz aktywną misję":"Tablica kontraktów",openBounty,"outline")
  )
}


// Profiles and leaderboards

function renderProfile(){
  if(!profile)return panel(heading("Brak profilu"),button("Menu",()=>move("home")));
  const owned=new Set(profile.unlocks.map(u=>u.achievement_id)),
    classCount=profile.unlocks.filter(x=>x.achievement_id.startsWith("C")).length,
    total=owned.size-classCount;
  const groups=CATEGORIES.map(
    ([key,label,max])=>{
      const n=catalog.filter(c=>c.category===key&&owned.has(c.id)).length;
      return div("profileProgress",div("spaced",txt("small",label),txt("small",n+"/"+max)),progress(n/max*100))
    }
  );
  return panel(
    kicker("OPERATOR PROFILE"),
    heading(profile.username),
    div(
      "metrics",
      metric(profile.runs.length,"PEŁNE PRZEJŚCIA"),
      metric(total+"/100","KOLEKCJA"),
      metric(classCount+"/10","KLASY")
    ),
    button("🪶 Z lotu ptaka — Kampania",infinite,"secondary"),
    progress(total),
    groups,
    window.A194.collection(profile.username),
    window.LastShift.collection(profile.username),
    window.Flight.collection(profile.username),
    button("🎮 Arcade Classic · 81 starć",()=>choose("arcade")),
    bountySummary(),
    run?.mode==="arcade"?button("Wznów Arcade · "+run.answers.length+"/81",resume,"secondary"):null,
    pending&&account?button(
      "Zapisz ostatnie przejście gościa",
      ()=>task(async()=>{await claim(account,pending);await loadProfile(account)}),
      "outline"
    ):null,
    heading("Kolekcja operatora"),
    div(
      "filters",
      [
          ["all","Wszystkie"],
          ["general","Ogólne"],
          ["personal","Personalne"],
          ["class","Klasy"],
          ["career","Kariera"],
          ["time","Czasowe"]
        ].map(
        ([id,label])=>button(label,()=>{filter=id;render()},filter===id?"primary":"outline",{size:"sm"})
      )
    ),
    catalog.filter(c=>filter==="all"||filter===c.category).sort((a,b)=>Number(owned.has(b.id))-Number(owned.has(a.id))).map(
      c=>achievement(c,null,owned.has(c.id))
    ),
    heading("Historia przejść"),
    profile.runs.length?profile.runs.map(
      r=>div(
        "history",
        txt(
          "span",
          new Date(r.completed_at).toLocaleString("pl-PL",{timeZone:"Europe/Warsaw",dateStyle:"short",timeStyle:"short"})+" · Zestaw "+r.set_id+" · "+(r.mode==="guest"?"Gość":r.result.assisted?"Arcade · AUTO "+r.result.autoCount+"/81":"Arcade")+" · "+r.result.unlocked.filter(x=>!x.startsWith("C")).length+" osiągnięć"
        ),
        button("Zobacz raport",()=>{result=r.result;mode=r.mode;historical=true;move("report")},"outline",{size:"sm"})
      )
    ):note("Brak ukończonych przejść."),
    button("Menu główne",()=>move("home"),"outline"),
    button("Wyloguj się",logout,"ghost")
  )
}
let leaderboard=null;

function openLeaderboard(join){
  if(!account){leaderboard=null;auth("login",false,"leaderboard");return}
  task(async()=>{
    leaderboard=await api("leaderboard",join===undefined?{}:{join},account.token);
    move("leaderboard")
  })
}

function renderLeaderboard(){
  const data=leaderboard;
  return panel(
    kicker("ARCADE / HALL OF FAME"),
    heading("Ranking łowców osiągnięć"),
    note("Ranking graczy według unikalnych osiągnięć (100). Klasy są osobną statystyką. Nie wpływa na wyniki ankiety."),
    !data?button("Pobierz ranking",()=>openLeaderboard()):[
      note(
        data.joined?"Twój pseudonim i liczba osiągnięć są widoczne dla zalogowanych graczy.":"Dołączenie jest dobrowolne. Zalogowani gracze zobaczą Twój pseudonim, liczbę osiągnięć i klas."
      ),
      button(
        data.joined?"Opuść ranking":"Dołącz do rankingu",
        ()=>openLeaderboard(!data.joined),
        data.joined?"outline":"primary"
      ),
      data.rows.length?div(
        "leaderRows",
        data.rows.map(
          r=>div(
            "leaderRow"+(r.me?" leaderMe":""),
            txt("b",r.place===1?"🥇":r.place===2?"🥈":r.place===3?"🥉":r.place+".","leaderPlace"),
            div(
              "leaderInfo",
              div("spaced",txt("b",r.username+(r.me?" · TY":"")),txt("small",r.achievements+"/100")),
              progress(r.achievements),
              txt("small","Klasy: "+r.classes+"/10")
            )
          )
        )
      ):note("Ranking jest jeszcze pusty. Zostań pierwszym uczestnikiem."),
      button("Odśwież",()=>openLeaderboard(),"outline")
    ],
    button("Menu główne",()=>move("home"),"outline")
  )
}


// Main screen router

function render(){
  if(evolutionFrame)return;
  const shell=div("shell",el("header",{class:"top"},txt("span","SESJA ROYALE"),txt("span","PRIMAL SPARK  /  01")));
  if(error)shell.append(el("div",{class:"error",role:"alert"},error));
  if(notice)shell.append(txt("p",notice,"status"));
  switch(view){
    case "home":
      shell.append(
        el(
          "section",
          {class:"hero"},
          el(
            "img",
            {
              class:"cover",
              src:"./assets/start.webp",
              alt:"Sesja Royale — Primal Spark, plakat otwarcia",
              fetchPriority:"high",
              width:1280,
              height:720
            }
          ),
          txt("h1","SESJA ROYALE"),
          txt("h2","PRIMAL SPARK / ASCENSION"),
          txt("p","81 starć. 20 postaci. Twój wybór zmienia układ sił.")
        ),
        panel(
          kicker("Wybierz tryb"),
          run?button("Wznów przejście · "+run.answers.length+"/81",resume,"secondary"):null,
          button(
            div("",txt("strong","Głosowanie klasyczne"),txt("small","Oficjalny ranking · 81 starć")),
            ()=>choose("guest"),
            "primary",
            {class:"action mode-ballot"}
          ),
          button(
            div(
              "",
              txt("strong",account?"Mój profil Arcade":"Arcade"),
              txt("small",account?account.username+" · Classic / Bounty Hunt":"Classic / Bounty Hunt · kolekcja")
            ),
            arcade,
            "outline",
            {class:"action mode-arcade"}
          ),
          button(
            div(
              "",
              txt("strong","Z lotu ptaka — Kampania"),
              txt(
                "small",
                window.Infinite.access(account,pending).proof||profile?.runs?.some(r=>r.mode==="guest")?"5 semestrów • ok. 10 min na semestr":account?"Sprawdź dostęp na koncie "+account.username:"Po głosowaniu lub po zalogowaniu na konto z wynikiem"
              )
            ),
            infinite,
            "outline",
            {class:"action mode-flight"}
          ),
          button("Ranking łowców osiągnięć",()=>openLeaderboard(),"outline"),
          pending?button("Zapisz głosowanie na koncie • Z lotu ptaka",pendingReport,"secondary"):null,
          txt(
            "p",
            "Udział dobrowolny. Do rankingu trafiają wyłącznie głosy z trybu klasycznego. Konto nie jest wymagane. Jeśli zapiszesz przejście na koncie, jego statystyki będą powiązane z pseudonimem. Nie używaj danych uczelnianych.",
            "introInfo"
          )
        ),
        div("stats",metric(20,"POSTACI"),metric(81,"STARĆ"),metric(100,"OSIĄGNIĘĆ")),
        el(
          "details",
          {class:"reportGroup extraBadges"},
          txt("summary","Odznaki minigier"),
          window.A194.collection(null),
          window.LastShift.collection(null),
          window.Flight.collection(account?.username)
        )
      );
      break;
    case "choose":
      shell.append(
        panel(
          button("‹ Wróć",()=>move(mode==="arcade"&&profile?"profile":"home"),"ghost"),
          kicker(mode==="guest"?"OFICJALNE GŁOSOWANIE":"TRYB ARCADE"),
          heading("Wybierz zestaw"),
          note(mode==="guest"?"Twój głos trafi do rankingu.":"To przejście nie zmieni oficjalnego rankingu."),
          mode==="guest"&&account?div("reportGroup",
            note(linkVote?"Po ukończeniu przypiszemy wynik i statystyki do profilu "+account.username+" i odblokujemy kampanię na innych urządzeniach.":"Głosowanie bez przypisania do konta."),
            button(linkVote?"Głosuj bez przypisania do konta":"Włącz zapis na koncie",()=>{linkVote=!linkVote;render()},"outline")
          ):null,
          run?note("Nowe przejście zastąpi niezakończony zapis na tym urządzeniu."):null,
          pending&&mode==="guest"?note(
            "Masz niezapisane osiągnięcia z poprzedniego przejścia gościa. Nowe ukończone głosowanie zastąpi ten lokalny raport."
          ):null,
          [1,2].map(
            n=>button(
              div("",txt("strong","Zestaw "+n+" →"),txt("small","81 starć · 20 postaci")),
              ()=>start(n),
              n===1?"primary":"outline",
              {class:"action"}
            )
          )
        )
      );
      break;
    case "login":
    case "register":
      {
        const reg=view==="register";
        const field=(label,props)=>el("label",{},label,el("input",{class:"input",required:true,...props}));
        shell.append(
          panel(
            button("‹ Wróć",()=>move(returnView==="flight"?"home":returnView),"ghost"),
            kicker("OPERATOR ACCESS"),
            heading(reg?"Utwórz profil":"Zaloguj się"),
            claimAfterAuth?note("Połączymy statystyki głosowania z Twoim pseudonimem i odblokujemy Z lotu ptaka na tym koncie."):null,
            el(
              "form",
              {class:"form",onsubmit:authenticate},
              field(
                "Identyfikator operatora",
                {
                  value:name,
                  oninput:e=>name=e.target.value,
                  placeholder:"np. Elektryk2137",
                  minLength:3,
                  maxLength:24,
                  pattern:"[A-Za-z0-9_]{3,24}",
                  autocomplete:"username",
                  autocapitalize:"none",
                  spellcheck:false
                }
              ),
              txt("small","3–24 znaki: litery A–Z, cyfry, podkreślenie."),
              field(
                "Hasło",
                {
                  type:"password",
                  value:password,
                  oninput:e=>password=e.target.value,
                  minLength:8,
                  maxLength:72,
                  autocomplete:reg?"new-password":"current-password"
                }
              ),
              reg?field(
                "Powtórz hasło",
                {
                  type:"password",
                  value:confirmation,
                  oninput:e=>confirmation=e.target.value,
                  minLength:8,
                  autocomplete:"new-password"
                }
              ):null,
              reg?note("Zapamiętaj hasło. Bez e-maila nie ma automatycznego odzyskiwania konta. Nie używaj hasła uczelnianego."):null,
              el("button",{class:"button primary lg",type:"submit",disabled:busy},busy?"Łączenie…":reg?"Utwórz konto":"Zaloguj się")
            ),
            button(
              reg?"Masz konto? Zaloguj się":"Nie masz konta? Zarejestruj się",
              ()=>auth(reg?"login":"register",claimAfterAuth,returnView),
              "ghost"
            )
          )
        );
        break;
      }
    case "battle":
      {
        if(!run){move("home");return}
        const idx=run.answers.length,round=run.rounds[idx];
        if(!round){move("checkpoint");return}
        const mark=MILESTONES[idx];
        warmRound(run,idx+1);
        shell.append(
          panel(
            kicker("ZESTAW "+run.set+" / "+(run.mode==="guest"?"GŁOS OFICJALNY":"ARCADE")),
            div("progressHead",heading("Starcie "+(idx+1)+" / 81"),txt("span",Math.round(idx/81*100)+"%")),
            progress(idx/81*100),
            mark?el("aside",{class:"milestone"},txt("b",mark.title),txt("small",mark.text)):null,
            voteBoard(round,best,worst,(b,w)=>{best=b;worst=w;render()},run.answers,run),
            button("Zatwierdź i kontynuuj →",next,"primary",{disabled:best===null||worst===null}),
            run.mode==="arcade"?[autoPanel(),classicAnalysis()]:null,
            button("Zapisz na tym urządzeniu i wróć",()=>move("home"),"ghost")
          )
        );
        break;
      }
    case "checkpoint":
      {
        if(!run){move("home");return}
        const idx=run.answers.length,end=idx===81;
        shell.append(
          panel(
            div(
              "checkpoint",
              el(
                "img",
                {
                  class:"intermission",
                  src:end?"./assets/mission.png":"./assets/grid.png",
                  alt:end?"Odpowiedź asymptotyczna — Mission Complete":"Synchronizacja z KSE — Grid Control"
                }
              ),
              kicker(end?"SR-81 / MISSION COMPLETE":"SR-50 / GRID CONTROL"),
              heading(end?"Odpowiedź asymptotyczna":"Synchronizacja z KSE"),
              txt("div",idx+"/81","big"),
              txt(
                "p",
                end?"Wszystkie starcia zakończone. Zatwierdź przejście, aby obliczyć osiągnięcia.":"System zsynchronizowany. Kontynuuj misję."
              )
            ),
            button(
              busy?"Obliczanie…":end?"Zatwierdź i zobacz raport":"Kontynuuj",
              ()=>{
                if(end)complete();else{setRun({...run,checkpointSeen:true});move("battle")}
              }
            ),
            button("Wróć do menu (zachowaj zapis)",()=>move("home"),"ghost")
          )
        );
        break;
      }
    case "bounty":
      shell.append(bountyBoard());
      break;
    case "bountyDetails":
      shell.append(bountyDetails());
      break;
    case "bountyBattle":
      shell.append(bountyBattle());
      break;
    case "bountySubmit":
      shell.append(
        panel(
          kicker("BOUNTY / FINAL CHECK"),
          div(
            "checkpoint",
            txt("div","25/25","big"),
            heading("Misja zakończona"),
            txt("p","Wszystkie odpowiedzi zapisano. Zatwierdź, aby serwer zweryfikował cel i stabilność.")
          ),
          button(busy?"Weryfikacja…":"Zatwierdź i zobacz raport",bountyFinish),
          button("Wróć do tablicy kontraktów",openBounty,"outline")
        )
      );
      break;
    case "bountyReport":
      shell.append(bountyReport());
      break;
    case "bountyAbandon":
      shell.append(
        panel(
          kicker("BOUNTY / ABORT"),
          heading("Porzucić aktywną misję?"),
          txt(
            "p",
            "Zapisane odpowiedzi przepadną, a próba zostanie oznaczona jako porzucona. Nie wpływa to na kolekcję ani ranking."
          ),
          button("Tak, porzuć misję",bountyAbandon,"destructive"),
          button("Wróć do misji",bountyResume,"outline")
        )
      );
      break;
    case "report":
      shell.append(report());
      break;
    case "profile":
      shell.append(renderProfile(),button("Ranking łowców osiągnięć",()=>openLeaderboard(),"outline"));
      break;
    case "leaderboard":
      shell.append(
        account?renderLeaderboard():panel(
          heading("Ranking łowców osiągnięć"),
          button("Zaloguj się",()=>openLeaderboard()),
          button("Menu",()=>move("home"),"outline")
        )
      );
      break;
    default:
      view="home";
      render();
      return;
  }
  shell.append(el("footer",{},"SESJA ROYALE   /   SEZON 01   /   8.0.0"));
  root.replaceChildren(shell)
}
if(new URLSearchParams(location.search).has("portrety")) { showPortraitGallery(); } else {
  render();
  loadCatalog();
  if(new URLSearchParams(location.search).has("butrymizacja")&&!document.querySelector("dialog[open]"))showGaganFilm(true);
  if(new URLSearchParams(location.search).has("sesja")&&!document.querySelector("dialog[open]"))infinite();
}
