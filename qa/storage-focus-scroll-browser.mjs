/* Browser regression for non-destructive presentation profiles. */
import {chromium} from "playwright";
import {createServer} from "node:http";
import {readFile,mkdir} from "node:fs/promises";
import {resolve,extname,sep} from "node:path";
import assert from "node:assert/strict";
const root=resolve("."),out=resolve("visual-qa/storage-types");
await mkdir(out,{recursive:true});
const mime={".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"application/javascript; charset=utf-8",".svg":"image/svg+xml",".png":"image/png"};
const server=createServer(async(req,res)=>{try{let p=resolve(root,"."+decodeURIComponent(new URL(req.url,"http://localhost").pathname));if(p===root)p=resolve(root,"index.html");if(!p.startsWith(root+sep)){res.writeHead(403);res.end();return}const bytes=await readFile(p);res.writeHead(200,{"content-type":mime[extname(p)]||"application/octet-stream"});res.end(bytes)}catch{res.writeHead(404);res.end()}});
await new Promise(r=>server.listen(0,"127.0.0.1",r));
const origin="http://127.0.0.1:"+server.address().port;
const browser=await chromium.launch({headless:true,args:["--no-sandbox"]});
const ctx=await browser.newContext({viewport:{width:1280,height:720},reducedMotion:"reduce"});
await ctx.route("https://cdn.jsdelivr.net/npm/reveal.js@5.1.0/dist/**",async route=>{const name=new URL(route.request().url()).pathname.split("/dist/").pop();await route.fulfill({path:resolve(root,"node_modules/reveal.js/dist",name),contentType:mime[extname(name)]||"application/octet-stream"})});
const page=await ctx.newPage(),errors=[];page.on("pageerror",e=>errors.push(String(e)));
const expectText=async(locator,text)=>{await locator.filter({hasText:text}).waitFor();assert.ok((await locator.textContent()).includes(text))};

try{
 await page.emulateMedia({reducedMotion:"no-preference"});
 for(const viewport of [{width:1280,height:720},{width:1920,height:1080}]){
  await page.setViewportSize(viewport);await page.goto(origin+"/slides/storage/types-scroll.html");await page.waitForFunction(()=>document.body.dataset.ready==="true");
  const s=page.locator('section[data-stage="interface"]');assert.equal(await s.count(),1);
  const index=Number(await s.getAttribute("data-record"));await page.evaluate(i=>StorageFoundationsGo(i),index);await page.waitForFunction(i=>document.body.dataset.current===String(i),index);
  const scroll=async p=>{await s.evaluate((s,p)=>{const v=StorageFoundationsDeck.getViewportElement(),r=s.closest(".scroll-page").getBoundingClientRect(),vr=v.getBoundingClientRect();v.scrollTop+=r.top-vr.top+(r.height-v.clientHeight)*p},p);await page.waitForFunction(p=>Math.abs(Number(document.querySelector('section[data-stage="interface"] .fs-focus-host').dataset.focusProgress)-p)<.035,p)};
  assert.equal(await s.locator(".fs-focus-marker").count(),4);assert.equal(await s.evaluate(s=>getComputedStyle(s.closest(".scroll-page").querySelector(".scroll-page-sticky")).position),"sticky");
  await s.locator(".focus-world").evaluate(e=>e.dataset.identity="persistent");
  let previous=null;for(const p of [0,.125,.25,.5,.75,1,.75,.5,.25,0]){await scroll(p);const a=await s.evaluate(e=>{const v=e.querySelector(".focus-world"),h=e.querySelector(".fs-focus-host"),r=e.querySelector(".focus-narrative").getBoundingClientRect(),d=e.querySelector(".focus-visual").getBoundingClientRect();return {box:v.getAttribute("viewBox"),id:v.dataset.identity,phase:h.dataset.focusPhase,title:e.querySelector(".focus-narrative h3").textContent,clear:d.right<=r.left+1,clip:["x","y","width","height"].map(k=>v.querySelector("[data-focus-clip]").getAttribute(k)).join(" ")}});assert.equal(a.id,"persistent");assert.ok(a.clear);assert.equal(a.clip,a.box);if(previous!==null)assert.notEqual(a.box,previous);previous=a.box;assert.equal(Number(a.phase),Math.round(p*4));if(p===.25)assert.match(a.title,/path/i);if(p===.75)assert.match(a.title,/object/i);await page.screenshot({path:resolve(out,viewport.width+"-focus-"+p+".png")})}
  await scroll(.25);await page.locator("[data-mode]").click();await page.waitForFunction(()=>document.body.dataset.view==="slide");await page.waitForFunction(()=>document.querySelector('section[data-stage="interface"] .fs-focus-host').dataset.focusPhase==="1");await page.locator("[data-mode]").click();await page.waitForFunction(()=>document.body.dataset.view==="scroll");await page.waitForFunction(()=>document.querySelector('section[data-stage="interface"] .fs-focus-host').dataset.focusPhase==="1");
  // A second concept uses the same pinned camera without duplicating sections.
  const object=page.locator('section[data-stage="object"]');assert.equal(await object.count(),1);
  const objectIndex=Number(await object.getAttribute("data-record"));await page.evaluate(i=>StorageFoundationsGo(i),objectIndex);await page.waitForFunction(i=>document.body.dataset.current===String(i),objectIndex);
  assert.equal(await object.locator(".fs-focus-marker").count(),4);await object.locator(".focus-world").evaluate(e=>e.dataset.identity="object-persistent");
  const expected=["What is an object?","Identify the object","The actual content","Describe the data","Three parts, one object"];
  const objectScroll=async p=>{await object.evaluate((s,p)=>{const v=StorageFoundationsDeck.getViewportElement(),r=s.closest(".scroll-page").getBoundingClientRect(),vr=v.getBoundingClientRect();v.scrollTop+=r.top-vr.top+(r.height-v.clientHeight)*p},p);await page.waitForFunction(p=>Math.abs(Number(document.querySelector('section[data-stage="object"] .fs-focus-host').dataset.focusProgress)-p)<.035,p)};
  for(const p of [0,.25,.5,.75,1,.75,.5,.25,0]){
   await objectScroll(p);const phase=Math.round(p*4);
   const audit=await object.evaluate(e=>{const svg=e.querySelector(".focus-world"),h=e.querySelector(".fs-focus-host"),r=e.querySelector(".focus-narrative").getBoundingClientRect(),d=e.querySelector(".focus-visual").getBoundingClientRect();return {identity:svg.dataset.identity,phase:h.dataset.focusPhase,title:e.querySelector("h3").textContent,description:e.querySelector(".focus-narrative p").textContent,box:svg.getAttribute("viewBox"),clip:["x","y","width","height"].map(k=>svg.querySelector("[data-focus-clip]").getAttribute(k)).join(" "),parts:[...svg.querySelectorAll("[data-object-part]")].map(x=>Number(x.getAttribute("opacity"))),clear:d.right<=r.left+1,narrativeFits:r.bottom<=e.getBoundingClientRect().bottom+1}});
   assert.equal(audit.identity,"object-persistent");assert.equal(Number(audit.phase),phase);assert.equal(audit.title,expected[phase]);assert.ok(audit.description.length>0&&audit.clear&&audit.narrativeFits);assert.equal(audit.box,audit.clip);
   if(phase>=1&&phase<=3){assert.ok(audit.parts[phase-1]>.95);assert.ok(audit.parts.filter((_,i)=>i!==phase-1).every(v=>v<.2))}
   await page.screenshot({path:resolve(out,viewport.width+"-object-focus-"+phase+".png")});
  }

  const shared=page.locator('section[data-stage="shared"]');assert.equal(await shared.count(),1);assert.equal(await shared.locator(".fs-focus-marker").count(),4);
  const sharedIndex=Number(await shared.getAttribute("data-record"));await page.evaluate(i=>StorageFoundationsGo(i),sharedIndex);await page.waitForFunction(i=>document.body.dataset.current===String(i),sharedIndex);
  await shared.locator(".focus-world").evaluate(e=>e.dataset.identity="shared-persistent");
  const sharedScroll=async p=>{await shared.evaluate((s,p)=>{const v=StorageFoundationsDeck.getViewportElement(),r=s.closest(".scroll-page").getBoundingClientRect(),vr=v.getBoundingClientRect();v.scrollTop+=r.top-vr.top+(r.height-v.clientHeight)*p},p);await page.waitForFunction(p=>Math.abs(Number(document.querySelector('section[data-stage="shared"] .fs-focus-host').dataset.focusProgress)-p)<.012,p)};
  let previousPacket=null;
  for(const p of [0,.2,.3,.5,.56,.6,.7,.8,1,.8,.5,.3,0]){
   await sharedScroll(p);const a=await shared.evaluate(e=>{const h=e.querySelector(".fs-focus-host"),v=e.querySelector(".focus-world"),d=e.querySelector(".focus-visual").getBoundingClientRect(),n=e.querySelector(".focus-narrative").getBoundingClientRect();return {identity:v.dataset.identity,phase:h.dataset.focusPhase,value:h.dataset.sharedValue,received:h.dataset.sharedReceived,box:v.getAttribute("viewBox"),packet:v.querySelector('[data-shared-packet="write"]').getAttribute("transform"),clear:d.right<=n.left+1,description:e.querySelector(".focus-narrative p").textContent}});
   assert.equal(a.identity,"shared-persistent");assert.equal(a.phase,String(Math.round(p*4)));assert.equal(a.value,p>=.42?"Data 42":"Data 15");assert.equal(a.received,p>=.75?"Data 42":"—");assert.ok(a.clear&&a.description.length>0);
   if(p===.2)previousPacket=a.packet;if(p===.3&&previousPacket!==null)assert.notEqual(a.packet,previousPacket);
   await page.screenshot({path:resolve(out,viewport.width+"-shared-focus-"+p+".png")});
  }

  const bucket=page.locator('section[data-stage="bucket"]');assert.equal(await bucket.count(),1);assert.equal(await bucket.locator(".fs-focus-marker").count(),5);
  const bucketIndex=Number(await bucket.getAttribute("data-record"));await page.evaluate(i=>StorageFoundationsGo(i),bucketIndex);await page.waitForFunction(i=>document.body.dataset.current===String(i),bucketIndex);
  await bucket.locator(".focus-world").evaluate(e=>e.dataset.identity="bucket-persistent");
  const bucketScroll=async p=>{await bucket.evaluate((s,p)=>{const v=StorageFoundationsDeck.getViewportElement(),r=s.closest(".scroll-page").getBoundingClientRect(),vr=v.getBoundingClientRect();v.scrollTop+=r.top-vr.top+(r.height-v.clientHeight)*p},p);await page.waitForFunction(p=>Math.abs(Number(document.querySelector('section[data-stage="bucket"] .fs-focus-host').dataset.focusProgress)-p)<.012,p)};
  const bucketTitles=["A bucket holds objects","Choose the bucket","Every object has a key","Group related objects","A slash is part of the key","One logical container"];
  assert.deepEqual(await bucket.locator("[data-bucket-object]").evaluateAll(els=>els.map(e=>[e.dataset.key,e.dataset.size])),[["products/shirt.jpg","2 MB"],["products/shoes.jpg","3 MB"],["videos/demo.mp4","800 MB"],["backups/db.zip","5 GB"]]);
  assert.ok(await bucket.locator("[data-bucket-s3-icon]").evaluate(async e=>{const r=await fetch(e.getAttribute("href"));return r.ok&&(await r.text()).includes("Amazon-Simple-Storage-Service")}));
  for(const p of [0,.2,.4,.6,.8,1,.8,.6,.4,.2,0]){
   await bucketScroll(p);const phase=Math.round(p*5);
   const a=await bucket.evaluate(e=>{const h=e.querySelector(".fs-focus-host"),v=e.querySelector(".focus-world"),d=e.querySelector(".focus-visual").getBoundingClientRect(),n=e.querySelector(".focus-narrative").getBoundingClientRect();return {identity:v.dataset.identity,phase:h.dataset.focusPhase,title:e.querySelector("h3").textContent,description:e.querySelector(".focus-narrative p").textContent,clear:d.right<=n.left+1,termsHidden:e.querySelector(".focus-terms").hidden,underlined:[...e.querySelectorAll("[data-bucket-prefix]")].filter(x=>x.getAttribute("text-decoration")==="underline").length,parts:[...e.querySelectorAll("[data-bucket-object]")].map(x=>Number(x.getAttribute("opacity")))}});
   assert.equal(a.identity,"bucket-persistent");assert.equal(a.phase,String(phase));assert.equal(a.title,bucketTitles[phase]);assert.ok(a.clear&&a.termsHidden&&a.description.length>0);
   if(phase===3)assert.equal(a.underlined,2);if(phase===2)assert.ok(a.parts[0]>.95&&a.parts.slice(1).every(v=>v<.22));
   await page.screenshot({path:resolve(out,viewport.width+"-bucket-focus-"+phase+".png")});
  }

  const conflict=page.locator('section[data-stage="conflict"]');assert.equal(await conflict.count(),1);assert.equal(await conflict.locator(".fs-focus-marker").count(),5);
  const conflictIndex=Number(await conflict.getAttribute("data-record"));await page.evaluate(i=>StorageFoundationsGo(i),conflictIndex);await page.waitForFunction(i=>document.body.dataset.current===String(i),conflictIndex);
  await conflict.locator(".focus-world").evaluate(e=>e.dataset.identity="conflict-persistent");
  const conflictScroll=async p=>{await conflict.evaluate((s,p)=>{const v=StorageFoundationsDeck.getViewportElement(),r=s.closest(".scroll-page").getBoundingClientRect(),vr=v.getBoundingClientRect();v.scrollTop+=r.top-vr.top+(r.height-v.clientHeight)*p},p);await page.waitForFunction(p=>Math.abs(Number(document.querySelector('section[data-stage="conflict"] .fs-focus-host').dataset.focusProgress)-p)<.012,p)};
  let firstPacket,secondPacket;
  for(const p of [0,.2,.3,.4,.6,.7,.8,1,.8,.6,.4,.2,0]){
   await conflictScroll(p);const a=await conflict.evaluate(e=>{const h=e.querySelector(".fs-focus-host"),v=e.querySelector(".focus-world"),d=e.querySelector(".focus-visual").getBoundingClientRect(),n=e.querySelector(".focus-narrative").getBoundingClientRect();return {identity:v.dataset.identity,phase:h.dataset.focusPhase,value:h.dataset.conflictValue,state:h.dataset.conflictState,beliefs:[...v.querySelectorAll("[data-conflict-belief]")].map(x=>x.textContent),packets:[...v.querySelectorAll("[data-conflict-motion]")].map(x=>x.getAttribute("transform")),clear:d.right<=n.left+1,description:e.querySelector(".focus-narrative p").textContent,warning:v.querySelector("[data-conflict-warning]").getAttribute("opacity")}});
   assert.equal(a.identity,"conflict-persistent");assert.equal(a.phase,String(Math.round(p*5)));assert.equal(a.value,p>=.87?"Photo":p>=.35?"Invoice":"Free");assert.equal(a.warning,p>=.87?"1":"0");assert.ok(a.clear&&a.description.length>0);
   if(p===.6)assert.match(a.beliefs[1],/stale/);if(p===.2)firstPacket=a.packets[0];if(p===.3&&firstPacket)assert.notEqual(firstPacket,a.packets[0]);if(p===.7)secondPacket=a.packets[1];if(p===.8&&secondPacket)assert.notEqual(secondPacket,a.packets[1]);
   await page.screenshot({path:resolve(out,viewport.width+"-conflict-focus-"+p+".png")});
  }


  const intro=page.locator('section[data-stage="object-intro"]');assert.equal(await intro.count(),1);assert.equal(await intro.locator(".fs-focus-marker").count(),8);
  const introIndex=Number(await intro.getAttribute("data-record"));await page.evaluate(i=>StorageFoundationsGo(i),introIndex);await page.waitForFunction(i=>document.body.dataset.current===String(i),introIndex);
  await intro.locator(".focus-world").evaluate(e=>e.dataset.identity="intro-persistent");
  const introScroll=async p=>{await intro.evaluate((s,p)=>{const v=StorageFoundationsDeck.getViewportElement(),r=s.closest(".scroll-page").getBoundingClientRect(),vr=v.getBoundingClientRect();v.scrollTop+=r.top-vr.top+(r.height-v.clientHeight)*p},p);await page.waitForFunction(p=>Math.abs(Number(document.querySelector('section[data-stage="object-intro"] .fs-focus-host').dataset.focusProgress)-p)<.012,p)};
  let putBefore,returnBefore;
  for(const p of [0,.2,.29,.34,.4,.55,.6,.68,.73,.8,1,.8,.6,.4,.2,0]){
   await introScroll(p*5/8);const a=await intro.evaluate(e=>{const h=e.querySelector(".fs-focus-host"),v=e.querySelector(".focus-world"),d=e.querySelector(".focus-visual").getBoundingClientRect(),n=e.querySelector(".focus-narrative").getBoundingClientRect();return {identity:v.dataset.identity,phase:h.dataset.focusPhase,stored:h.dataset.introStored,received:h.dataset.introReceived,put:v.querySelector('[data-intro-packet="put"]').getCTM().e,ret:v.querySelector('[data-intro-packet="response"]').getCTM().e,putPos:v.querySelector('[data-intro-packet="put"]').getAttribute("transform"),returnPos:v.querySelector('[data-intro-packet="response"]').getAttribute("transform"),description:e.querySelector(".focus-narrative p").textContent,clear:d.right<=n.left+1,termsHidden:e.querySelector(".focus-terms").hidden}});
   assert.equal(a.identity,"intro-persistent");assert.equal(a.phase,String(Math.round(p*5)));assert.equal(a.stored,String(p>=.39));assert.equal(a.received,String(p>=.78));assert.ok(a.clear&&a.termsHidden&&a.description.length>0);
   const x=s=>Number(s.match(/translate\(([^ ]+)/)[1]);if(p===.29)putBefore=x(a.putPos);if(p===.34)assert.ok(x(a.putPos)>putBefore);if(p===.68)returnBefore=x(a.returnPos);if(p===.73)assert.ok(x(a.returnPos)<returnBefore);
   await page.screenshot({path:resolve(out,viewport.width+"-intro-focus-"+p+".png")});
  }
  const ownership=page.locator('section[data-stage="ownership"]');assert.equal(await ownership.count(),1);assert.equal(await ownership.locator(".fs-focus-marker").count(),5);
  const ownIndex=Number(await ownership.getAttribute("data-record"));await page.evaluate(i=>StorageFoundationsGo(i),ownIndex);await page.waitForFunction(i=>document.body.dataset.current===String(i),ownIndex);
  await ownership.locator(".focus-world").evaluate(e=>e.dataset.identity="ownership-persistent");
  const ownScroll=async p=>{await ownership.evaluate((s,p)=>{const v=StorageFoundationsDeck.getViewportElement(),r=s.closest(".scroll-page").getBoundingClientRect(),vr=v.getBoundingClientRect();v.scrollTop+=r.top-vr.top+(r.height-v.clientHeight)*p},p);await page.waitForFunction(p=>Math.abs(Number(document.querySelector('section[data-stage="ownership"] .fs-focus-host').dataset.focusProgress)-p)<.012,p)};
  const ownTitles=["Same disks. Different interfaces.","The client manages ext4","Send a block address","Send a file request","The server manages ext4","Where does the filesystem live?"];
  let prevPacket;
  for(const p of [0,.2,.3,.34,.4,.5,.6,.8,1,.8,.6,.4,.2,0]){
   await ownScroll(p);const a=await ownership.evaluate(e=>{const h=e.querySelector(".fs-focus-host"),v=e.querySelector(".focus-world"),d=e.querySelector(".focus-visual").getBoundingClientRect(),n=e.querySelector(".focus-narrative").getBoundingClientRect();return {identity:v.dataset.identity,phase:h.dataset.focusPhase,title:e.querySelector(".focus-narrative h3").textContent,description:e.querySelector(".focus-narrative p").textContent,block:h.dataset.blockStored,file:h.dataset.fileStored,packet:v.querySelector('[data-ownership-packet="block-net"]').getAttribute("transform"),clear:d.right<=n.left+1,termsHidden:e.querySelector(".focus-narrative .focus-terms").hidden,endpoints:["block","file"].map(k=>{const r=v.querySelector('[data-ownership-cell="'+k+'-3"] rect').getBBox(),path=v.querySelector('[data-ownership-route="'+k+'-disk"] > path'),p=path.getPointAtLength(path.getTotalLength());return [r.y-p.y,Math.abs(p.x-r.x-r.width/2)]})}});
   assert.equal(a.identity,"ownership-persistent");assert.equal(a.phase,String(Math.round(p*5)));assert.equal(a.title,ownTitles[Math.round(p*5)]);assert.equal(a.block,String(p>=.47));assert.equal(a.file,String(p>=.90));assert.ok(a.clear&&a.termsHidden&&a.description.length>0);assert.deepEqual(a.endpoints,[[6,0],[6,0]]);
   if(p===.3)prevPacket=a.packet;if(p===.34&&prevPacket)assert.notEqual(a.packet,prevPacket);
   await page.screenshot({path:resolve(out,viewport.width+"-ownership-focus-"+p+".png")});
  }

  const api=page.locator('section[data-stage="api"]');assert.equal(await api.count(),1);assert.equal(await api.locator(".fs-focus-marker").count(),5);
  const apiIndex=Number(await api.getAttribute("data-record"));await page.evaluate(i=>StorageFoundationsGo(i),apiIndex);await page.waitForFunction(i=>document.body.dataset.current===String(i),apiIndex);
  await api.locator(".focus-world").evaluate(e=>e.dataset.identity="api-persistent");
  const apiScroll=async p=>{await api.evaluate((s,p)=>{const v=StorageFoundationsDeck.getViewportElement(),r=s.closest(".scroll-page").getBoundingClientRect(),vr=v.getBoundingClientRect();v.scrollTop+=r.top-vr.top+(r.height-v.clientHeight)*p},p);await page.waitForFunction(p=>Math.abs(Number(document.querySelector('section[data-stage="api"] .fs-focus-host').dataset.focusProgress)-p)<.012,p)};
  const apiHost=api.locator(".fs-focus-host");
  for(const [p,method,before,after,reply] of [[.2,"GET",false,false,"404 Not Found"],[.4,"PUT",false,true,"200 OK"],[.6,"GET",true,true,"200 OK · bytes"],[.8,"DELETE",true,false,"204 No Content"]]){
   await apiScroll(p);assert.equal(await apiHost.getAttribute("data-api-operation"),method);assert.equal(await apiHost.getAttribute("data-api-present"),String(before));
   const packet=api.locator('[data-api-route="request"] [data-api-packet="0"]'),start=await packet.getAttribute("transform");await page.waitForTimeout(300);assert.notEqual(await packet.getAttribute("transform"),start,"flow moves while scroll is stationary");
   await api.locator('.fs-focus-host[data-api-complete="true"]').waitFor({timeout:5000});assert.equal(await apiHost.getAttribute("data-api-present"),String(after));assert.equal(await api.locator("[data-api-response]").textContent(),reply);
   assert.equal(await api.locator('[data-api-card="shirt.jpg"]').getAttribute("data-api-present"),"true");assert.equal(await api.locator('[data-api-card="shoe.jpg"]').getAttribute("data-api-present"),"true");
   assert.equal(await api.locator(".focus-world").getAttribute("data-identity"),"api-persistent");await page.screenshot({path:resolve(out,viewport.width+"-api-"+p+".png")});
   if(p===.4){await page.waitForTimeout(850);const a=await packet.getAttribute("transform");await page.waitForTimeout(300);assert.notEqual(await packet.getAttribute("transform"),a,"request flow repeats after completion");}
  }
  await apiScroll(1);assert.equal(await apiHost.getAttribute("data-api-present"),"false");await apiScroll(.6);assert.equal(await apiHost.getAttribute("data-api-present"),"true");await apiScroll(0);assert.equal(await apiHost.getAttribute("data-api-present"),"false");

  // Chapter openings: one persistent camera, decision cards and live motion at a stationary scroll position.
  for(const [id,count,pros,cons,examples] of [
   ["block-intro",7,"Why databases often use block storage","What the client must manage","Choose it for frequent small updates"],
   ["file-intro",7,"Why shared files are useful","What sharing costs","Choose it for shared files"],
   ["object-intro",9,"Why object storage scales well","Why not use it as an ordinary disk?","Choose it for independent content"]
  ]){
   const s=page.locator('section[data-stage="'+id+'"]');assert.equal(await s.count(),1);assert.equal(await s.locator(".fs-focus-marker").count(),count-1);
   const index=Number(await s.getAttribute("data-record"));await page.evaluate(i=>StorageFoundationsGo(i),index);await page.waitForFunction(i=>document.body.dataset.current===String(i),index);
   await s.locator(".focus-world").evaluate(e=>e.dataset.identity="workload-persistent");
   const scroll=async phase=>{const p=phase/(count-1);await s.evaluate((s,p)=>{const v=StorageFoundationsDeck.getViewportElement(),r=s.closest(".scroll-page").getBoundingClientRect(),vr=v.getBoundingClientRect();v.scrollTop+=r.top-vr.top+(r.height-v.clientHeight)*p},p);await page.waitForFunction(({id,phase})=>document.querySelector('section[data-stage="'+id+'"] .fs-focus-host').dataset.focusPhase===String(phase),{id,phase})};
   const first=id==="object-intro"?5:3;
   for(const [phase,title] of [[first,pros],[first+1,cons],[first+2,examples]]){
    await scroll(phase);assert.equal(await s.locator(".focus-narrative h3").textContent(),title);assert.ok((await s.locator(".focus-narrative p").textContent()).length>25);assert.equal(await s.locator(".focus-world").getAttribute("data-identity"),"workload-persistent");
    const audit=await s.evaluate((e,i)=>{const svg=e.querySelector(".focus-world"),card=svg.querySelector('[data-workload-decision="'+i+'"] rect').getBBox(),v=svg.viewBox.baseVal,n=e.querySelector(".focus-narrative").getBoundingClientRect(),d=e.querySelector(".focus-visual").getBoundingClientRect();return {contains:v.x<=card.x+1&&v.y<=card.y+1&&v.x+v.width>=card.x+card.width-1&&v.y+v.height>=card.y+card.height-1,clear:d.right<=n.left+1}},phase-first);
    assert.ok(audit.contains&&audit.clear,JSON.stringify(audit));await page.screenshot({path:resolve(out,viewport.width+"-"+id+"-decision-"+phase+".png")});
   }
   if(id!=="object-intro"){await scroll(2);const packet=s.locator('[data-workload-route="'+(id==="block-intro"?"block":"file1")+'"] [data-workload-packet="0"]');const a=await packet.getAttribute("transform");await page.waitForTimeout(330);assert.notEqual(a,await packet.getAttribute("transform"));if(id==="block-intro"){await s.locator('.fs-focus-host[data-workload-stored="true"]').waitFor({timeout:4000});assert.equal(await s.locator('[data-workload-cell="3"] [data-workload-value]').textContent(),"Data 42")}}
   await scroll(0);if(id==="block-intro")assert.equal(await s.locator('[data-workload-cell="3"] [data-workload-value]').textContent(),"Data 15");
  }

 }
 assert.deepEqual(errors,[]);console.log("FOCUS SCROLL QA PASS");
}finally{await browser.close();server.close()}
