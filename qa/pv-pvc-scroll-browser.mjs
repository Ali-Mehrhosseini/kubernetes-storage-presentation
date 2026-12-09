import {chromium} from "playwright";
import {createServer} from "node:http";
import {readFile,mkdir} from "node:fs/promises";
import {resolve,extname,sep} from "node:path";
import assert from "node:assert/strict";
const root=resolve("."),out=resolve("visual-qa/pv-pvc-scroll");await mkdir(out,{recursive:true});
const mime={".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"application/javascript; charset=utf-8",".svg":"image/svg+xml",".png":"image/png"};
const server=createServer(async(req,res)=>{try{let p=resolve(root,"."+decodeURIComponent(new URL(req.url,"http://localhost").pathname));if(!p.startsWith(root+sep)){res.writeHead(403);res.end();return}const bytes=await readFile(p);res.writeHead(200,{"content-type":mime[extname(p)]||"application/octet-stream"});res.end(bytes)}catch{res.writeHead(404);res.end()}});
await new Promise(r=>server.listen(0,"127.0.0.1",r));const origin="http://127.0.0.1:"+server.address().port;
const browser=await chromium.launch({headless:true,args:["--no-sandbox"]});
try{for(const viewport of [{width:1280,height:720},{width:1920,height:1080}]){
 const ctx=await browser.newContext({viewport,reducedMotion:"no-preference"});
 await ctx.route("https://cdn.jsdelivr.net/npm/reveal.js@5.1.0/dist/**",async route=>{const name=new URL(route.request().url()).pathname.split("/dist/").pop();await route.fulfill({path:resolve(root,"node_modules/reveal.js/dist",name),contentType:mime[extname(name)]||"application/octet-stream"})});
 const page=await ctx.newPage(),errors=[];page.on("pageerror",e=>errors.push(String(e)));
 await page.goto(origin+"/slides/kubernetes/pv-pvc-scroll.html");
 await page.waitForFunction(()=>document.body.dataset.ready==="true");
 const plan=await page.evaluate(()=>[...document.querySelectorAll("section[data-stage]")].map(s=>({id:s.dataset.stage,count:Number(s.dataset.phases)})));
 assert.equal(plan.length,9);assert.equal(plan.reduce((n,p)=>n+p.count,0),35);
 const go=async(id,phase)=>{
  await page.evaluate(({id,phase})=>{const sections=[...document.querySelectorAll("section[data-stage]")],index=sections.findIndex(s=>s.dataset.stage===id),v=StorageScrollDeck.getViewportElement(),total=sections.reduce((n,s)=>n+Number(s.dataset.phases),0),offset=sections.slice(0,index).reduce((n,s)=>n+Number(s.dataset.phases),0);v.scrollTop=Math.max(0,Math.min(v.scrollHeight-v.clientHeight,(offset+phase+.5)/total*v.scrollHeight-v.clientHeight/2))},{id,phase});
  await page.waitForFunction(({id,phase})=>StorageScrollDeck.getCurrentSlide()?.dataset.stage===id&&StorageScrollDeck.getCurrentSlide()?.dataset.phase===String(phase),{id,phase});
 };
 assert.equal(plan.find(p=>p.id==="why").count,6);await go("why",0);
 assert.equal(await page.locator(".cluster-story").getAttribute("data-write-running"),"true");
 const sample=()=>page.evaluate(()=>{const s=document.querySelector(".cluster-canvas");return {time:s.getCurrentTime(),paused:s.animationsPaused(),positions:[...s.querySelectorAll(".connector-payload")].map(e=>{const m=e.getCTM();return [m.e,m.f]})}});
 const first=await sample();await page.waitForTimeout(330);const second=await sample();assert.ok(second.time>first.time,"SVG animation clock advances");assert.notDeepEqual(first.positions,second.positions,"Packets actually move");
 await page.waitForTimeout(1550);const third=await sample();assert.ok(third.time>second.time,"Animation continues after the first cycle");assert.ok(await page.locator('.cluster-canvas animateMotion[repeatCount="indefinite"]').count()>=2);
 assert.equal(await page.locator("body").evaluate(e=>getComputedStyle(e).backgroundColor),"rgb(255, 255, 255)");
 const geometry=await page.evaluate(()=>{const s=document.querySelector(".cluster-canvas"),box=e=>e.getBoundingClientRect(),disks=[...s.querySelectorAll("[data-physical-disk]")].map(e=>({svg:e.querySelector("rect").getBBox(),label:box(e.querySelector("text"))})),workers=[...s.querySelectorAll("[data-worker]")].map(e=>e.querySelector("rect").getBBox()),pod=s.querySelector('[data-cluster-object="original-pod"] rect').getBBox(),payload=box(s.querySelector(".connector-payload circle:nth-child(2)"));return {workers:workers.map(r=>[r.x,r.y,r.width,r.height]),disks:disks.map(d=>[d.svg.width,d.svg.height,d.svg.y,d.label.height]),pod:[pod.width,pod.height],packet:payload.width}});
 assert.deepEqual(geometry.workers,[[60,8,510,494],[630,8,510,494]],"Worker geometry matches Longhorn engineDraw");
 assert.ok(geometry.disks.every(([w,h,y,lh])=>w===434&&h===184&&y===299&&lh>=16),"Disk cards must match Longhorn and remain legible");
 assert.deepEqual(geometry.pod,[434,76],"Pod matches Longhorn component dimensions");
 assert.ok(geometry.packet>=9,"Animated packet too small at actual viewing scale");console.log("Longhorn reference geometry",JSON.stringify(geometry));
 await page.screenshot({path:resolve(out,viewport.width+"-opening-live.png")});
 await go("why",1);await page.waitForFunction(()=>document.querySelector(".cluster-story").dataset.filledBlocks==="6");assert.equal(await page.locator('[data-order-state="available"]').count(),6);assert.equal(await page.locator("[data-existing-data]").count(),8);await page.screenshot({path:resolve(out,viewport.width+"-disk-filled.png")});
 await go("why",2);await page.waitForFunction(()=>document.querySelector(".cluster-story").dataset.destruction==="playing");await page.waitForTimeout(220);await page.screenshot({path:resolve(out,viewport.width+"-pod-destruction.png")});await page.waitForFunction(()=>document.querySelector(".cluster-story").dataset.destruction==="complete");assert.equal(await page.locator(".cluster-story").getAttribute("data-filled-blocks"),"6");assert.equal(await page.locator("[data-physical-disk]").count(),2);assert.equal(await page.locator('[data-order-state="inaccessible"]').count(),6);assert.equal(await page.locator("[data-existing-data]").count(),8);assert.equal(await page.locator(".cluster-story").getAttribute("data-write-running"),"false");assert.equal(await page.locator('[data-cluster-object="write"]').getAttribute("data-shown"),"false");
 await go("why",0);assert.equal(await page.locator(".cluster-story").getAttribute("data-write-running"),"true");
 await page.mouse.move(viewport.width/2,viewport.height/2);const delta=await page.evaluate(()=>StorageScrollDeck.getViewportElement().clientHeight);await page.mouse.wheel(0,delta);await page.waitForFunction(()=>StorageScrollDeck.getCurrentSlide()?.dataset.stage==="why"&&StorageScrollDeck.getCurrentSlide()?.dataset.phase==="1");
 for(const p of plan){for(let i=0;i<p.count;i++){await go(p.id,i);const section=page.locator('section[data-stage="'+p.id+'"]');if(p.id==="why"){assert.equal(await section.locator("[data-worker]").count(),2);const shown=async id=>await section.locator('[data-cluster-object="'+id+'"]').getAttribute("data-shown");assert.equal(await shown("original-pod"),String(i<2));assert.equal(await section.locator("[data-existing-data]").count(),8);assert.equal(await section.locator("[data-order-id]").count(),6);assert.equal(await section.locator("[data-order-id=\"1042\"] text").textContent(),"1042");assert.equal(await shown("replacement-pod"),String(i>=3));assert.match(await section.locator('[data-cluster-object="original-pod"]').textContent(),/Database Pod/);assert.equal(await shown("maintenance"),String(i>=2));assert.equal(await shown("read"),String(i>=4));assert.doesNotMatch(await section.textContent(),/Pod-local data \(illustrative\)|Local data area|Local data on Worker/);}if(p.id==="static-yaml"){
const expected=[["pv"],["pv","pvc"],["pv","pvc"],["pv","pvc"],["pv","pvc"],["pvc","pod"],["pod"],["pv","pvc","pod"]][i];
assert.deepEqual(await section.locator(".code-window").evaluateAll(els=>els.map(e=>e.dataset.file)),expected);
assert.equal(await section.locator("[data-static-resource]").count(),i===0?2:i<5?3:4);
assert.equal(await section.getAttribute("data-bound"),String(i>=4));assert.equal(await section.getAttribute("data-mounted"),String(i>=6));
if(i===2)assert.equal(await section.locator('[data-link="pv-mode--claim-mode"]').count(),1);
if(i===4)assert.equal(await section.locator('[data-resource-link="1"]').count(),1);
if(i===5)assert.equal(await section.locator('[data-link="claim--pod-claim"]').count(),1);
if(i===6)assert.equal(await section.locator('[data-link="static-volume-name--static-mount-name"]').count(),1);
await page.waitForTimeout(500);
const visible=await section.locator(".code-window").evaluateAll(els=>els.map(e=>{const b=e.getBoundingClientRect(),lines=[...e.querySelectorAll(".code-line")],last=lines.at(-1).getBoundingClientRect();return {file:e.dataset.file,fit:e.dataset.codeFits,last:lines.at(-1).textContent,within:last.bottom<=b.bottom+1&&last.right<=b.right+1}}));
assert.ok(visible.every(x=>x.fit==="true"&&x.within),"All YAML lines must be visible: "+JSON.stringify(visible));
if(i>=5)assert.ok(visible.some(x=>x.file==="pod"&&x.last.includes("claimName: myclaim")));
if(i===7){assert.equal(await section.locator("[data-link]").count(),4);assert.equal(await section.locator(".linked-code").getAttribute("data-route-fallback"),"false");}
if(i===6){const len=Number(await section.locator("[data-link]").getAttribute("data-route-length"));assert.ok(len<220,"Same-file route must be local: "+len);}
if(i>=2){const routes=await section.locator("[data-link]").evaluateAll(els=>els.map(e=>({id:e.dataset.link,length:Number(e.dataset.routeLength)})));console.log("Code routes",i,routes);}
}if(p.id==="dynamic-yaml"&&i===3)assert.equal(await section.locator('[data-link="volume-name--mount-name"]').count(),1);if(p.id==="persistence"&&i===1)assert.match(await section.textContent(),/Deleted/);if(p.id==="persistence"&&i===2)assert.match(await section.textContent(),/Replacement Pod/);await page.waitForTimeout(p.id==="why"?1900:500);await page.screenshot({path:resolve(out,viewport.width+"-"+p.id+"-"+i+".png")})}}
 await go("why",5);await go("why",1);await page.waitForFunction(()=>document.querySelector(".cluster-story").dataset.filledBlocks==="6");assert.equal(await page.locator('[data-order-id="1042"]').getAttribute("data-order-state"),"available");await go("static-yaml",3);await go("static-yaml",0);assert.equal(await page.locator('section[data-stage="static-yaml"] [data-link]').count(),0);
 await go("static-yaml",2);await page.locator("[data-mode]").click();await page.waitForFunction(()=>!StorageScrollDeck.isScrollView()&&StorageScrollDeck.getCurrentSlide()?.dataset.phase==="2");
 await page.locator("[data-mode]").click();await page.waitForFunction(()=>StorageScrollDeck.isScrollView()&&StorageScrollDeck.getCurrentSlide()?.dataset.phase==="2");
 await go("quiz",1);await page.locator('section[data-stage="quiz"] button[data-value="B"]').click();assert.match(await page.locator('section[data-stage="quiz"]').textContent(),/Correct!/);
 assert.deepEqual(errors,[]);await ctx.close();
}console.log("PV_PVC_SCROLL_BROWSER_QA PASS")}finally{await browser.close();server.close()}
