// A purely cosmetic interlude. Called once after a successful manual round.
window.rectorEvent = (() => {
 const lines = ["Na podstawie decyzji władz uczelni…", "…nic się nie zmienia."];
 const preview = new URLSearchParams(location.search).has("rektor");
 let active = false;
 function show(demo = false, round = 0, scheduled = false) {
  // Bounty Hunt uses the base rate. Classic passes the confirmed round number.
  const chance = round >= 71 ? .009 : round >= 51 ? .005 : .001;
  if (active || (!scheduled && !demo && Math.random() >= chance)) return false;
  const dialog = document.createElement("dialog");
  if (!dialog.showModal) return false;
  active = true;
  dialog.className = "rector";
  dialog.setAttribute("aria-label","Interwencja Rektora");
  dialog.innerHTML = `
   <div class="rcBeam"></div><div class="rcDust"></div>
   <div class="rcArt"><img src="./assets/rector.webp" alt="Rektor w purpurowych szatach ze złotym berłem nad kampusem"></div>
   <img class="rcSeal" src="./assets/rector-seal.svg" alt="">
   <div class="rcWords" aria-live="polite">
    <strong>Interwencja Rektora</strong><p></p><p></p>
   </div>
   <button class="rcSkip" type="button">Pomiń ✕</button>
   <div class="rcMenu"><strong>Sesja Royale</strong><h2>Interwencja Rektora</h2>
    <button type="button">▶ Odtwórz scenę</button></div>`;
  const find = s => dialog.querySelector(s);
  const menu = find(".rcMenu"), play = find(".rcMenu button"), skip = find(".rcSkip");
  const captions = dialog.querySelectorAll(".rcWords p");
  const synth = window.speechSynthesis;
  let timers = [], voiceLine, running = false, ready = false;
  function later(fn, ms) {
   timers.push(setTimeout(fn,ms));
  }
  function stop() {
   running = false;
   timers.forEach(clearTimeout);
   timers = [];
   if (voiceLine) {
    voiceLine.onend = voiceLine.onerror = null;
    voiceLine = null;
    synth.cancel();
   }
  }
  function close() {
   stop();
   dialog.close();
   dialog.remove();
   active = false;
  }
  function finish() {
   if (!demo) return close();
   stop();
   dialog.classList.remove("rcPlaying");
   menu.hidden = false;
   play.textContent = "↻ Odtwórz ponownie";
   play.focus();
  }
  function speak(index, minTime, done) {
   captions[index].textContent = lines[index];
   const voice = synth?.getVoices().find(v => /^pl(-|_|$)/i.test(v.lang));
   if (!voice || !window.SpeechSynthesisUtterance || synth.speaking || synth.pending) {
    later(done,minTime);
    return;
   }
   const utterance = new SpeechSynthesisUtterance(lines[index].replaceAll("…",""));
   utterance.voice = voice;
   utterance.lang = "pl-PL";
   utterance.rate = .94;
   voiceLine = utterance;
   const start = performance.now();
   function advance() {
    if (!running || voiceLine !== utterance) return;
    voiceLine = null;
    later(done,Math.max(0,minTime-(performance.now()-start)));
   }
   utterance.onend = utterance.onerror = advance;
   later(() => {
    if (voiceLine === utterance) { advance(); synth.cancel(); }
   },minTime+2200);
   try { synth.speak(utterance); } catch { advance(); }
  }
  function start() {
   if (running || !ready || !active) return;
   running = true;
   menu.hidden = true;
   skip.focus();
   captions.forEach(p => p.textContent = "");
   dialog.classList.add("rcPlaying");
   later(() => speak(0,2600,() => later(() => speak(1,2050,() => {
    dialog.classList.add("rcExit");
    later(() => { dialog.classList.remove("rcExit"); finish(); },420);
   }),520)),3500);
  }
  skip.onclick = close;
  play.onclick = start;
  dialog.oncancel = e => { e.preventDefault(); close(); };
  menu.hidden = !demo;
  play.disabled = true;
  if (demo) skip.textContent = "Do gry ✕";
  document.body.append(dialog);
  dialog.showModal();
  synth?.getVoices();
  const art = find(".rcArt img");
  const timeout = setTimeout(() => { if (!ready && active) close(); },6000);
  timers.push(timeout);
  function loaded() {
   if (!active || ready) return;
   if (!art.naturalWidth) return close();
   clearTimeout(timeout);
   ready = true;
   play.disabled = false;
   if (demo) play.focus(); else start();
  }
  if (art.complete) loaded();
  else { art.onload = loaded; art.onerror = close; }
  return ready || active;
 }
 if (preview) show(true);
 return (round, scheduled) => show(false, round, scheduled);
})();
