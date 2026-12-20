// Z lotu ptaka — local cosmetic encounter, independent of votes.
window.Flight=(()=>{
 const avatar=window.SR_PORTRAITS[18];
 const local=new Map(),run=s=>"sr.release1.fly.run."+(s.runId??s.missionId),key=u=>"sr.release1.fly.badges."+JSON.stringify(u||null);
 function get(k){try{return local.get(k)??localStorage.getItem(k)??""}catch{return local.get(k)||""}}
 function put(k,v){local.set(k,v);try{localStorage.setItem(k,v)}catch{}}
 const medals=[["Z lotu ptaka","Ukończ lot próbny"],["Chleb powszedni","Zbierz 8 kromek"],["Nalot dywanowy","Zniszcz 5 przyborów"],["Zemsta studenta","Wyłącz USOS"],["Top Gołąb","Doleć bez obrażeń"],["Windows Defender","Rozbij się o szybę"],["Cisza na farmie","Pokonaj Skibkę"],["Poza polem","Pokonaj Askirkę"],["Bilans zamknięty","Pokonaj Gagana"],["As przestworzy","Pokonaj Łukaszewicza"],["Doktor rehabilitowany","Zalicz semestr bez obrażeń"],["B2 wystarczyło","Pokonaj Angielkę"]];
 function collection(u){
  const got=get(key(u)),box=document.createElement("details");
  box.className="azCollection";
  box.innerHTML="<summary>🪶 Z lotu ptaka · "+got.length+"/12</summary>"+medals.map(([name,goal],i)=>"<p>"+(got.includes(i.toString(16))?"🏅 ":"◇ ")+name+"<small>"+goal+"</small></p>").join("")+"<small>Na tym urządzeniu · poza rankingiem</small>";
  return box;
 }
 function power(type){
  const fx=document.createElement("div");
  fx.className="pbFlyFx "+type;fx.setAttribute("aria-hidden","true");
  fx.innerHTML=(type==="glass"?'<strong>🐦</strong><img alt="" src="./powers/shattered.svg">':"")+Array.from({length:8},(_,i)=>'<i style="left:'+(i*11)+'%;--lag:'+((i*3)%8*.075)+'s">'+(type==="glass"?"🪶":"🕊️")+"</i>").join("")+"<b>"+(type==="glass"?"TWARDE LĄDOWANIE":"WŁADCA PRZESTWORZY")+"</b>";
  return fx;
 }
 const P=window.Pigeon;
 function play(session,user){
  return new Promise(resolve=>{
   const d=document.createElement("dialog");if(!d.showModal)return resolve();
   d.className="flyDialog";d.setAttribute("aria-label","Zięba-Zaręba • krótki lot");
   d.innerHTML='<header><b>LOT PRÓBNY　/　20 s</b><button>Pomiń ✕</button></header><section><div class="flyIntro"><div><small>ZIĘBA-ZARĘBA</small><h2>Z lotu ptaka</h2><p>Machaj skrzydłami spacją lub dotykiem. Leć przez złote obręcze.</p><p>Pełny tryb odblokujesz po wysłaniu 81 głosów, niezależnie od wyniku lotu.</p><button class="flyGo">▶ Start</button></div></div></section>';
   const area=d.querySelector("section"),s=P.init();
   document.body.append(d);d.showModal();let frame,active=false;
   const flap=()=>{if(active)P.act(s)};
   const keydown=e=>{if(active&&e.code==="Space"){e.preventDefault();if(!e.repeat)flap()}};
   window.addEventListener("keydown",keydown,true);
   d.onclose=()=>{active=false;cancelAnimationFrame(frame);window.removeEventListener("keydown",keydown,true);d.remove();resolve()};
   d.querySelector("header button").onclick=()=>d.close();
   d.querySelector(".flyGo").onclick=()=>{
    area.innerHTML='<canvas width="720" height="480" tabindex="-1" aria-label="Lot próbny"></canvas><div class="flyKeys"><button>↑ Machaj</button></div>';
    const canvas=area.querySelector("canvas"),ctx=canvas.getContext("2d");canvas.focus();
    area.querySelector("button").onpointerdown=canvas.onpointerdown=flap;active=true;
    let prev=performance.now();
    function loop(now){
     let dt=Math.min(.18,(now-prev)/1000);prev=now;
     while(dt>0){
      const f=Math.min(dt,1/90),out=P.step(s,f);dt-=f;
      if(out){
       active=false;
       const win=out!=="glass";
       if(session){
        put(run(session),win?"flock":"glass");
        const got=new Set(get(key(user)));
        if(win)got.add("0");else got.add("5");
        if(s.bread===8)got.add("1");if(win&&!s.damage)got.add("4");put(key(user),[...got].join(""))
       }
       area.innerHTML='<div class="flyEnd"><div class="flyPortrait"><img src="'+avatar+'" alt="Zaręba"></div><div><h2>'+(win?"Lot zaliczony":"Twarde lądowanie")+'</h2><p>Obręcze '+s.rings+'/8 · Chleb '+s.bread+'/8</p><p>Wynik lotu nie zmienia głosowania.</p><button class="flyBack">'+(session?"Wróć do głosowania":"Do menu")+'</button></div></div>';
       area.querySelector(".flyPortrait").append(power(win?"flock":"glass"));area.querySelector("button").onclick=()=>d.close();return
      }
     }
     window.drawPigeon(ctx,s,{});frame=requestAnimationFrame(loop)
    }loop(prev)
   }
  })
 }
 if(new URLSearchParams(location.search).has("lot")&&!document.querySelector("dialog[open]"))play();
 function award(u,ids){
  const got=new Set(get(key(u)));for(const id of ids)got.add(id.toString(16));put(key(u),[...got].join(""))
 }
 return {play,power,collection,award,form:s=>get(run(s))};
})();
