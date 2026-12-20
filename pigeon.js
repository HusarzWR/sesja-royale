// Short, unranked flight during the official ballot.
window.Pigeon=(()=>{
 const init=()=>({t:0,x:150,y:230,hp:3,max:3,damage:0,bread:0,rings:0,v:0,lock:0,inv:0,scene:"fly",objects:[215,265,233,178,235,284,208,245].map((y,i)=>({i,y,at:2.5+i*2.22}))});
 function act(s){if(s.lock<=0){s.v=-235;s.lock=.13}}
 function step(s,dt){
  s.t+=dt;s.lock-=dt;s.inv-=dt;
  s.v=Math.min(305,s.v+470*dt);s.y+=s.v*dt;
  if(s.y<78||s.y>394){s.y=Math.max(78,Math.min(394,s.y));s.v=s.y===394?-218:70}
  for(const a of s.objects){
   a.x=150+(a.at-s.t)*210;
   if(!a.done&&s.t>=a.at){
    a.done=true;const e=Math.abs(s.y-a.y);
    if(e>94){s.hp--;s.damage++;s.inv=1}
    if(e<65)s.bread++;if(e<43)s.rings++
   }
  }
  if(!s.hp)return "glass";
  if(s.t>=20)return "finish"
 }
 return {init,act,step}
})();