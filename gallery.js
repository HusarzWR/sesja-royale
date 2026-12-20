// Local preview only. Reuses the real voting component with fictional rounds.
function showPortraitGallery() {
  const shell = div("shell");
  root.replaceChildren(shell);
  const title = heading("Portrety postaci");
  const count = txt("p","Sprawdzam portrety…","note");
  const home = el("a",{href:"./index.html?v=6.1.0",class:"button outline"},"Wróć do gry");
  shell.append(panel(kicker("PODGLĄD • BEZ ZAPISU"),title,count,home));
  if(!new URLSearchParams(location.search).has("frame"))shell.firstChild.append(button("Sprawdź układ kart",e=>checkPortraitLayouts(e.currentTarget)));
  const order = [7,9,16,0,1,5,2,3,4,6,8,10,11,12,13,14,15,17,18,19,14];
  for(let i=0;i<8;i++){
    const forms = i===7;
    const ids = forms ? [1,5,18] : order.slice(i*3,i*3+3);
    const answers = forms ? [...Array(12).fill([1,2]), ...Array(9).fill([4,5])] : [];
    const rounds = answers.map(([b,w])=>[b,w,3]).concat([ids]);
    const preview = {mode:"guest",runId:"gallery",storyVersion:2,rounds};
    const row = panel(kicker(forms?"Po przemianie":"Karty "+(i+1)+" / 7"));
    function update(b,w){
      const board=voteBoard(ids,b,w,update,answers,preview);
      if(row.lastElementChild?.classList.contains("voteBoard"))row.lastElementChild.replaceWith(board);
      else row.append(board);
    }
    update(null,null);
    shell.append(row);
  }
  Promise.all(Object.entries(window.SR_PORTRAITS).map(([id,path])=>new Promise(resolve=>{
    const img=new Image();
    img.onload=()=>resolve(null);
    img.onerror=()=>resolve(NAMES[id]);
    img.src=path;
  }))).then(names=>{
    const missing=names.filter(Boolean);
    count.textContent="Portrety indywidualne • "+(names.length-missing.length)+"/"+names.length+
      (missing.length?" · Brakuje: "+missing.join(", "):" · Komplet");
  });
}

// Exercise the real CSS media queries in a same-origin preview, without network votes.
async function checkPortraitLayouts(button) {
  button.disabled = true;
  const frame=document.createElement("iframe");
  frame.setAttribute("aria-hidden","true");
  frame.tabIndex=-1;
  frame.style.cssText="position:fixed;left:-2000px;top:0;height:800px;border:none;pointer-events:none";
  const loaded=new Promise((resolve,reject)=>{
    frame.onload=resolve;
    frame.onerror=reject;
  });
  frame.src="./index.html?portrety&frame&v=6.1.0";
  document.body.append(frame);
  try {
    await loaded;
    const doc=frame.contentDocument;
    await doc.fonts.ready;
    const images=[...doc.querySelectorAll(".energyPortrait>.portrait img")];
    if(images.length!==24)throw Error("brak kart");
    await Promise.all(images.map(async img=>{
      try{await img.decode()}catch{await img.decode()}
    }));
    const errors=[];
    for(const width of [320,360,375,390,430,768,1280]){
      button.textContent="Sprawdzam • "+width+" px";
      frame.style.width=width+"px";
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      if(doc.documentElement.scrollWidth>width+1)errors.push(width+" strona");
      for(const row of doc.querySelectorAll(".voteGrid")){
        const boxes=[...row.querySelectorAll(".portrait img")].map(img=>img.getBoundingClientRect());
        if(boxes.some(box=>box.width<65||Math.abs(box.width-box.height)>1||Math.abs(box.width-boxes[0].width)>1))errors.push(width+" portrety");
        for(const label of row.querySelectorAll(".voteName,.voteRole,.voteStatus")){
          if(label.scrollWidth>label.clientWidth+1)errors.push(width+" "+label.textContent);
        }
      }
    }
    button.textContent=errors.length?"Sprawdź: "+[...new Set(errors)].join(", "):"✓ Układ kart poprawny • 7 szerokości";
  }catch(e){button.textContent="Powtórz kontrolę • "+e.message}
  finally{frame.remove();button.disabled=false}
}
