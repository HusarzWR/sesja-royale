class ApiError extends Error{constructor(public status:number,message:string){super(message)}}
const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization,apikey,content-type,x-client-info","Access-Control-Allow-Methods":"POST, OPTIONS","Content-Type":"application/json","Cache-Control":"no-store"};
const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:cors});
const base=Deno.env.get("SUPABASE_URL")!;
const service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const db=async(path:string,method="GET",body?:unknown)=>{
 const res=await fetch(base+"/rest/v1/"+path,{method,headers:{apikey:service,Authorization:"Bearer "+service,"Content-Type":"application/json",Prefer:"return=representation"},body:body===undefined?undefined:JSON.stringify(body)});
 if(!res.ok){console.error("DB error",res.status,path.split("?")[0]);throw new ApiError(500,"Błąd systemu. Spróbuj ponownie.");}
 const raw=await res.text();return raw?JSON.parse(raw):null;
};
const rpc=(name:string,args:unknown)=>db("rpc/"+name,"POST",args);
const enc=(s:string)=>encodeURIComponent(s);
const hash=async(s:string)=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s)))).map(x=>x.toString(16).padStart(2,"0")).join("");
const token=()=>Array.from(crypto.getRandomValues(new Uint8Array(32))).map(x=>x.toString(16).padStart(2,"0")).join("");
const isToken=(x:unknown):x is string=>typeof x==="string"&&/^[a-f0-9]{64}$/.test(x);
const isUuid=(x:unknown):x is string=>typeof x==="string"&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(x);
async function player(req:Request,required=true){
 const auth=req.headers.get("authorization")?.replace(/^Bearer /i,"")||"";
 if(!isToken(auth)){if(required)throw new ApiError(401,"Zaloguj się ponownie.");return null;}
 const rows=await db("sr_sessions?token_hash=eq."+await hash(auth)+"&expires_at=gt."+enc(new Date().toISOString())+"&select=player_id,sr_players(username)");
 if(!rows.length){if(required)throw new ApiError(401,"Sesja wygasła. Zaloguj się ponownie.");return null;}
 return {id:rows[0].player_id,username:rows[0].sr_players.username,tokenHash:await hash(auth)};
}

Deno.serve(async(req:Request)=>{
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers:cors});
 if(req.method!=="POST")return reply({},405);
 try{
  const b=await req.json();
  const p=await player(req,false);
  const runs="sr_runs?mode=eq.guest&completed_at=not.is.null&select=id,player_id,completed_at";
  let r;
  if(p)[r]=await db(runs+"&player_id=eq."+p.id+"&order=completed_at.asc&limit=1");
  if(!r&&isUuid(b.runId)&&isToken(b.runToken)){
   [r]=await db(runs+"&id=eq."+b.runId+"&token_hash=eq."+await hash(b.runToken));
   if(r?.player_id&&r.player_id!==p?.id)r=null;
  }
  if(!r)return reply({locked:true});
  const pilot=await hash("flight:"+(r.player_id??r.id));
  const alias=r.player_id?p!.username:"Gołąb "+pilot.slice(0,6).toUpperCase();
  if(b.action==="remove")await db("sr_flight_records?pilot=eq."+pilot,"DELETE");
  if(b.action==="post"){
   const {semester,bosses,ects,seconds,conditions,weapon,level}=b.score??{};
   if(![semester,bosses,ects,seconds,conditions,weapon,level].every(v=>Number.isSafeInteger(v)&&v>=0&&v<1e9)||
     semester<1||semester>100000||bosses<3*(semester-1)||bosses>5*semester||ects>10000*semester||conditions>semester||
     weapon>5||level<1||level>5||seconds<150*(semester-1)||seconds>(Date.now()-Date.parse(r.completed_at))/1000+60)
     return reply({error:"Nieprawidłowy wynik."},400);
   await rpc("sr_flight_best",{p:{pilot,alias,semester,bosses,ects,seconds,conditions,weapon,level}});
  }
  const scores=await db("sr_flight_records?select=alias,semester,bosses,ects,seconds,conditions,weapon,level&order=semester.desc,bosses.desc,ects.desc,seconds.desc&limit=100");
  return reply({alias,profile:!!r.player_id,scores});
 }catch(err){return reply({error:"Nie udało się potwierdzić dostępu."},err instanceof ApiError?err.status:400)}
});