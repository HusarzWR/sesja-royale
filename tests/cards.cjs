// Run with Node and Playwright installed. All requests are intercepted locally.
const {chromium}=require("playwright"),assert=require("node:assert/strict"),path=require("node:path"),fs=require("node:fs");
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM || undefined,args:["--no-sandbox"]});
 try {
 const page=await browser.newPage({reducedMotion:"reduce"});
 const issues=[];
 page.on("pageerror",error=>issues.push(error.message));
 const base=path.resolve(__dirname,"..");
 const rounds=Array.from({length:81},(_,i)=>[0,1,2].map(n=>(i*3+n)%20));
 let added=false,failed="";
 await page.route("**/*",route=>{
   const url=new URL(route.request().url());
   if(url.host==="test.invalid"){
     let file=path.join(base,url.pathname);
     if(!file.startsWith(base+path.sep))return route.abort();
     if(/(idzkowski|steczkowski)\.webp$/.test(file)){
       if(!added)return route.fulfill({status:404,body:""});
       if(!fs.existsSync(file))file=path.join(base,"assets/characters/skibko.webp");
     }
     if(!fs.existsSync(file)||failed&&file.endsWith(failed))return route.fulfill({status:404,body:""});
     return route.fulfill({path:file});
   }
   const action=route.request().postDataJSON()?.action;
   if(!["catalog","start","finish"].includes(action))issues.push(action);
   return route.fulfill({headers:{"access-control-allow-origin":"*"},json:action==="catalog"?{catalog:[]}:action==="start"?{rounds,runId:"mock",runToken:"test"}:{stability:100,unlocked:[]}});
 });
 await page.goto("https://test.invalid/index.html");
 await page.getByText("👤 Głosowanie klasyczne").click();
 await page.getByText("Zestaw 1 →").click();
 await page.waitForSelector(".voteCard",{timeout:3000});
 async function check(ids,after=false){
   await page.evaluate(({ids,after})=>{
     run.rounds[0]=ids;
     if(after){
       run.rounds=Array.from({length:19},()=>[1,2,3]).concat(Array.from({length:6},()=>[4,5,6]),[ids]);
       run.answers=Array.from({length:19},()=>[1,2]).concat(Array.from({length:6},()=>[4,5]));
     }
     best=worst=null;render();
   },{ids,after});
   await page.waitForFunction(()=>[...document.querySelectorAll(".energyPortrait>.portrait img")].every(i=>i.naturalWidth&&!i.hidden),null,{timeout:3500});
   const result=await page.evaluate(()=>{
     const cards=Array.from(document.querySelectorAll(".voteCard"));
     const sizes=cards.map(c=>{
       const img=c.querySelector(".portrait img"),r=img.getBoundingClientRect();
       return [r.width,r.height,img.getAttribute("src"),getComputedStyle(img).objectFit];
     });
     const clipped=[...document.querySelectorAll(".voteName,.voteRole,.voteStatus")].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.innerText);
     return {sizes,clipped,overflow:document.documentElement.scrollWidth>innerWidth};
   });
   assert(!result.overflow && !result.clipped.length,JSON.stringify(result));
   for(const [i,[w,h,src,fit]] of result.sizes.entries()){
     assert(w>65&&Math.abs(w-h)<1&&Math.abs(w-result.sizes[0][0])<1&&fit==="contain",JSON.stringify(result));
     if(after&&i<2)assert(src.endsWith(i===0?"askirka-zero.webp":"gagan-butrym.webp"),src);
     else if(!added&&[7,16].includes(ids[i])||failed&&src.includes("domyslny"))assert(src.endsWith("domyslny_mezczyzna.webp"));
     else assert.equal(src,await page.evaluate(id=>window.SR_PORTRAITS[id],ids[i]));
   }
 }
 for(const width of [320,360,375,390,430,768,1280]){
  await page.setViewportSize({width,height:800});
  for(let i=0;i<7;i++)await check(rounds[i]);
  await check([7,9,16]);
  if(process.env.SHOTS)await page.screenshot({path:"../card"+width+".png"});
  await check([1,5,18],true);
  if(process.env.SHOTS)await page.screenshot({path:"../after"+width+".png"});
  await page.evaluate(()=>{run.answers=[]});
 }
 added=true;
 await page.reload();await page.getByText(/Wznów przejście/).click();
 await check([7,9,16]);
 for(let id=0;id<20;id++){
   await check([id,(id+1)%20,(id+2)%20]);
   await page.locator(".voteRole-best").first().click();
   await page.waitForFunction(()=>document.querySelector(".drawnPower")?.naturalWidth,null,{timeout:2500});
   await page.locator(".voteRole-worst").nth(1).click();
   assert.equal(await page.locator(".voteRole.isSelected").count(),2);
   assert.equal(await page.locator(".mutationHint,.signal3").count(),0);
 }
 failed="gagan.webp";
 await page.reload();await page.getByText(/Wznów przejście/).click();
 await check([5,2,1]);
 assert.equal(await page.locator(".portrait img").first().getAttribute("src"),"./assets/characters/domyslny_mezczyzna.webp");
 assert.deepEqual(issues,[]);
 console.log("OK: 7 viewport sizes, 20 portraits and powers, two forms, placeholders and replacements");
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
