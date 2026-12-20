"use strict";

// Rebuild from confirmed votes. Rerenders and resumes never roll the dice again.
window.SRStory = (() => {
  function roll(key, event, attempt) {
    let seed = 2166136261;
    for (const ch of key + "/" + event + "/" + attempt) {
      seed = Math.imul(seed ^ ch.charCodeAt(0), 16777619);
    }
    seed ^= seed >>> 16;
    seed = Math.imul(seed, 0x7feb352d);
    seed ^= seed >>> 15;
    seed = Math.imul(seed, 0x846ca68b);
    return ((seed ^ (seed >>> 16)) >>> 0) / 4294967296;
  }
  function ranked(session, answers, from) {
    const events = [], seen = new Set();
    const best = Array(20).fill(0), worst = Array(20).fill(0);
    const chance = (event, n, p) => roll(session.runId, event, n) < p;
    let instability = 0, last = 0, rectorChecked = false;
    for (let index = 0; index < answers.length; index++) {
      const round = index + 1;
      const [b, w] = answers[index];
      best[b]++;
      worst[w]++;
      if (session.rounds[index].includes(1)) {
        instability = Math.max(0, instability + (b === 1 || w === 1 ? 1 : -1));
      }
      // Eight complete ballots between scenes. No interruptions at the start or end.
      if (round <= 10 || round > 76 || seen.size >= 3 || round - last <= 8) continue;
      function trigger(type, data) {
        seen.add(type);
        last = round;
        if (index >= from) events.push({ index, ...data });
      }
      if (!seen.has("askirka") && (b === 1 || w === 1) && instability >= 7) {
        trigger("askirka", {phase: 2});
      } else if (!seen.has("gagan") && w === 5 && worst[5] >= 3 &&
                 (worst[5] >= 6 || chance("gagan", worst[5], [0,0,0,.2,.45,.75][worst[5]]))) {
        trigger("gagan", {count: worst[5]});
      } else if (!seen.has("shift") && round >= 30 && w === 0 && worst[0] >= 5 &&
                 (worst[0] >= 7 || chance("shift", worst[0], .5))) {
        trigger("shift", {shift: true});
      } else if (!seen.has("flight") && round >= 50 && b === 18 && best[18] >= 5 &&
                 (best[18] >= 6 || chance("flight", best[18], .5))) {
        trigger("flight", {flight: true});
      } else if (!seen.has("rector") && round >= 55) {
        const eligible = !rectorChecked && worst.some((n,id) => n >= 8 && !best[id]);
        if (eligible) rectorChecked = true;
        if ((eligible && chance("rector", 0, .4)) || chance("surprise", round, .005)) {
          trigger("rector", {rector: true});
        }
      }
    }
    return {phase: seen.has("askirka") ? 2 : 0, transformed: seen.has("gagan"), events};
  }

// Preserve Arcade, Bounty Hunt and pre-release saves.
  const BUTRYM_CHANCES=[0,0,0,0,.10,.20,.40,.65,1];
  function butrymThreshold(key){
 // Stable independent-looking draws for each run, including synced Bounty missions.
    let seed=2166136261;
    for(const ch of String(key))seed=Math.imul(seed^ch.charCodeAt(0),16777619);
    const guaranteed=BUTRYM_CHANCES.length-1;
    for(let n=4;n<guaranteed;n++){
      let t=seed=(seed+0x6D2B79F5)|0;
      t=Math.imul(t^(t>>>15),t|1);
      t^=t+Math.imul(t^(t>>>7),t|61);
      if(((t^(t>>>14))>>>0)/4294967296<BUTRYM_CHANCES[n])return n;
    }
    return guaranteed;
  }
// Rebuild story progress from the confirmed prefix, including after a resume.
  function previous(session,answers,from=answers.length){
    const ranked=session.mode==="guest",key=session.runId??session.missionId;
    const events=[],target=butrymThreshold(key);
    let phase=0,level=0,gagan=0,english=0;
    const late=ranked?session.rounds.findIndex((ids,n)=>n>=62&&n<79&&ids.includes(18)):-1;
    for(let i=0;i<answers.length;i++){
      const trio=session.rounds[i];
      if(ranked&&i===(late<0?71:late)&&i>=from)events.push({index:i,flight:true});
      if(trio.includes(0)&&++english===5&&i>=from)events.push({index:i,shift:true});
  // Replay the confirmed prefix so a completed escape stays latched across resumes.
      if(!phase&&trio.includes(1)){
        const [bestId,worstId]=answers[i];
        level=Math.max(0,level+(bestId===1||worstId===1?1:-1));
        if(level>=7){
    phase=2;
    if(i>=from)events.push({index:i,phase});
   }
      }
      if(trio.includes(5)&&(ranked||answers[i][1]===5)&&++gagan===target&&i>=from)
   events.push({index:i,count:gagan});
    }
    return {phase,transformed:gagan>=target,events};
  }
  return function storyState(session, answers, from = answers.length) {
    return session.mode === "guest" && session.storyVersion === 2
      ? ranked(session, answers, from)
      : previous(session, answers, from);
  };
})();
