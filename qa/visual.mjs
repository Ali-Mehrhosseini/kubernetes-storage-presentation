
import {chromium} from "playwright";
import {createServer} from "node:http";
import {readFile,mkdir} from "node:fs/promises";
import {resolve,extname,sep} from "node:path";
import assert from "node:assert/strict";
const root=resolve("."),out=resolve("visual-qa");
await mkdir(out,{recursive:true});
const mime={".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"application/javascript; charset=utf-8",".svg":"image/svg+xml",".png":"image/png"};
const server=createServer(async(req,res)=>{try{let p=resolve(root,"."+decodeURIComponent(new URL(req.url,"http://localhost").pathname));if(p===root)p=resolve(root,"index.html");if(!p.startsWith(root+sep)){res.writeHead(403);res.end();return}const bytes=await readFile(p);res.writeHead(200,{"content-type":mime[extname(p)]||"application/octet-stream"});res.end(bytes)}catch{res.writeHead(404);res.end()}});
await new Promise(r=>server.listen(8765,"127.0.0.1",r));
const browser=await chromium.launch({headless:true,args:["--no-sandbox"]});
const ctx=await browser.newContext({viewport:{width:1280,height:720},deviceScaleFactor:1,reducedMotion:"reduce"});
// Use the exact deployed Reveal.js release, installed locally for reproducible QA.
await ctx.route("https://cdn.jsdelivr.net/npm/reveal.js@5.1.0/dist/**",async route=>{const name=new URL(route.request().url()).pathname.split("/dist/").pop();await route.fulfill({path:resolve(root,"node_modules/reveal.js/dist",name),contentType:mime[extname(name)]||"application/octet-stream"})});
const page=await ctx.newPage(),errors=[];
page.on("pageerror",e=>errors.push(String(e)));
const topics=[["write-operation",5],["thin-provisioning",4],["engine-architecture",4],["read-operation",5],["write-latency",4],["replica-failure",4],["control-data",5]];
const url=id=>"http://127.0.0.1:8765/slides/longhorn/"+id+".html";
const pause=ms=>page.waitForTimeout(ms);
async function ready(id,embedded=true){await page.goto(url(id)+(embedded?"?embed=1":""));await page.locator(".stage .arch-split").waitFor();await page.waitForFunction(()=>!document.body.classList.contains("fallback"));await pause(200)}
async function measure(){return page.evaluate(()=>{let s=document.querySelector(".stage"),p=document.querySelector(".arch-split"),d=document.querySelector(".arch-pane"),e=document.querySelector(".arch-explanation"),n=document.querySelector(".note"),svg=document.querySelector(".labdiagram svg");return {ratio:Math.round(d.clientHeight/(p.clientHeight||1)*100),panel:e.clientHeight,note:n.scrollHeight,diagram:svg.getBoundingClientRect().height,stage:s.getBoundingClientRect().height,mode:p.dataset.mode,step:document.querySelector(".counter").textContent}})}
async function capture(name){await page.evaluate(()=>{document.activeElement?.blur();document.querySelector(".stage").dataset.controls="hidden"});await page.mouse.move(640,360);await pause(100);await page.screenshot({path:resolve(out,name+".png"),animations:"disabled"})}
const results=[];
try{
 for(const theme of ["light","dark"]){
  await ctx.addInitScript(v=>localStorage.setItem("longhorn-presentation-theme",v),theme);
  // addInitScript ordering is unspecified when there are two; set theme directly on each page as well.
  for(const [id,count] of topics){
   await ready(id);
   await page.evaluate(v=>{localStorage.setItem("longhorn-presentation-theme",v);document.documentElement.dataset.theme=v},theme);
   await page.waitForFunction(v=>document.documentElement.dataset.theme===v,theme);
   for(let step=1;step<=count;step++){
    if(step>1){await page.keyboard.press("ArrowDown");await page.waitForFunction(i=>document.querySelector(".counter").textContent.startsWith("Step "+i+" "),step)}
    await pause(120);const m=await measure();
    assert.equal(m.mode,"split",id+" split layout");
    assert.ok(m.diagram>150,id+" visible diagram");
    assert.ok(m.note<=m.panel+4,id+" explanation clipped at "+step+" "+JSON.stringify(m));
    assert.ok(m.ratio>=45,id+" insufficient architecture area");
    await capture(theme+"-"+id+"-"+step);
    results.push({theme,id,step,...m});
   }
   const end=(await measure()).step;
   await page.keyboard.press("m");await page.waitForFunction(()=>document.querySelector(".arch-split").dataset.mode==="architecture");assert.equal((await measure()).step,end);
   await page.keyboard.press("m");await page.waitForFunction(()=>document.querySelector(".arch-split").dataset.mode==="split");
   await page.keyboard.press("e");await page.waitForFunction(()=>document.querySelector(".arch-split").dataset.mode==="explanation");assert.equal((await measure()).step,end);
   await page.keyboard.press("e");await page.waitForFunction(()=>document.querySelector(".arch-split").dataset.mode==="split");
   await page.keyboard.press("=");await page.waitForFunction(()=>document.querySelector(".arch-zoom").textContent==="125%");
   await page.keyboard.press("0");await page.waitForFunction(()=>document.querySelector(".arch-zoom").textContent==="100%");
   await page.keyboard.press("Home");await page.waitForFunction(()=>document.querySelector(".counter").textContent.startsWith("Step 1 "));
   if(theme==="light"){
    await page.keyboard.press("c");assert.equal(await page.locator(".stage").getAttribute("data-controls"),"shown");
    await page.keyboard.press("c");assert.equal(await page.locator(".stage").getAttribute("data-controls"),"hidden");
    await page.setViewportSize({width:1440,height:900});await ready(id,false);await capture("study-"+id);await page.setViewportSize({width:1280,height:720});
   }
  }
 }
 await page.goto("http://127.0.0.1:8765/present.html?topic=write");await page.frameLocator("#slide-frame").locator(".stage").waitFor();await pause(2400);assert.equal(await page.locator("body").getAttribute("data-controls"),"hidden");await page.screenshot({path:resolve(out,"presenter-hidden.png")});await page.mouse.move(10,10);await pause(250);assert.equal(await page.locator("body").getAttribute("data-controls"),"shown");await page.screenshot({path:resolve(out,"presenter-shown.png")});
 // Navigation regression: test initial, intermediate and final animation steps.
 const navChecks=[];
 async function verifyNavigationGeometry(p){
  const checks=await p.evaluate(()=>{
   const footer=document.querySelector(".presentation-footer"),links=[...footer.querySelectorAll(".slide-link")];
   const counters=[...document.querySelectorAll(".topic-slide-number,.counter,.page-count,.topic-position")];
   const overlap=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
   return {nativeVisible:[...document.querySelectorAll(".reveal>.slide-number")].some(n=>getComputedStyle(n).display!=="none"&&n.getBoundingClientRect().width>0),counterPassive:counters.every(n=>getComputedStyle(n).pointerEvents==="none"),links:links.map(n=>{const r=n.getBoundingClientRect(),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return {label:n.textContent,hit:!!hit&&n.contains(hit),overlap:counters.some(c=>overlap(r,c.getBoundingClientRect()))}})};
  });
  assert.equal(checks.nativeVisible,false);assert.equal(checks.counterPassive,true);
  for(const l of checks.links){assert.equal(l.hit,true,JSON.stringify(l));assert.equal(l.overlap,false,JSON.stringify(l));}
 }
 for(const [idx,[id,count]] of topics.entries()){
  for(const step of [...new Set([1,Math.min(2,count),count])]){
   await ready(id,false);
   for(let n=1;n<step;n++)await page.keyboard.press("ArrowDown");
   await page.waitForFunction(n=>document.querySelector(".counter").textContent.startsWith("Step "+n+" "),step);
   await verifyNavigationGeometry(page);
   assert.equal(await page.locator(".topic-slide-number").textContent(),"Slide "+(idx+1)+" of "+topics.length);
   if(step===2)await page.screenshot({path:resolve(out,"navigation-"+id+".png")});
   if(idx<topics.length-1){
    await Promise.all([page.waitForURL(url(topics[idx+1][0])),page.getByRole("link",{name:/^Next slide:/}).click()]);
    await page.locator(".stage").waitFor();
    assert.equal(await page.locator(".counter").textContent(),"Step 1 of "+topics[idx+1][1]);
    await Promise.all([page.waitForURL(url(id)),page.getByRole("link",{name:/^Previous slide:/}).click()]);
   }else assert.equal(await page.locator(".slide-disabled[aria-label='Next slide']").count(),1);
   if(idx>0){await page.waitForFunction(()=>!!document.querySelector(".stage"));await Promise.all([page.waitForURL(url(topics[idx-1][0])),page.keyboard.press("ArrowLeft")]);}
   else assert.equal(await page.locator(".slide-disabled[aria-label='Previous slide']").count(),1);
   navChecks.push({id,step});
  }
 }
 await page.setViewportSize({width:1920,height:1080});await ready("control-data",true);
 await page.mouse.move(960,1000);await page.locator(".stage[data-controls=shown]").waitFor();await verifyNavigationGeometry(page);
 await page.screenshot({path:resolve(out,"navigation-embedded-1920.png")});
 await page.setViewportSize({width:1280,height:720});await ready("write-operation",false);
 await page.keyboard.press("ArrowDown");await page.waitForFunction(()=>document.querySelector(".counter").textContent.startsWith("Step 2 "));
 await Promise.all([page.waitForURL(url("thin-provisioning")),page.keyboard.press("PageDown")]);
 await page.locator(".stage").waitFor();
 await Promise.all([page.waitForURL(url("write-operation")),page.keyboard.press("PageUp")]);
 await page.goto("http://127.0.0.1:8765/present.html?topic=write");
 const frame=page.frameLocator("#slide-frame");await frame.locator(".stage").waitFor();
 await frame.locator("body:not(.fallback)").waitFor();
 await page.locator("#title").click();
 await page.keyboard.press("ArrowDown");await frame.locator(".counter").filter({hasText:"Step 2 "}).waitFor();
 await frame.locator(".labdiagram").click({position:{x:150,y:100}});
 await page.keyboard.press("ArrowDown");await frame.locator(".counter").filter({hasText:"Step 3 "}).waitFor();
 await page.mouse.move(10,10);
 await page.locator("#next").click();await frame.locator(".topic-slide-number").filter({hasText:"Slide 2 of "}).waitFor();
 await page.mouse.move(10,10);await page.locator("#prev").click();await frame.locator(".topic-slide-number").filter({hasText:"Slide 1 of "}).waitFor();
 const touch=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:1});
 try{
  await touch.route("https://cdn.jsdelivr.net/npm/reveal.js@5.1.0/dist/**",async route=>{const name=new URL(route.request().url()).pathname.split("/dist/").pop();await route.fulfill({path:resolve(root,"node_modules/reveal.js/dist",name),contentType:mime[extname(name)]||"application/octet-stream"})});
  const p=await touch.newPage();p.on("pageerror",e=>errors.push(String(e)));
  await p.goto(url("write-operation")+"?embed=1");await p.locator(".stage").waitFor();await p.waitForFunction(()=>!document.body.classList.contains("fallback"));
  await verifyNavigationGeometry(p);await p.screenshot({path:resolve(out,"navigation-touch.png")});
  await Promise.all([p.waitForURL(url("thin-provisioning")+"?embed=1"),p.getByRole("link",{name:/^Next slide:/}).tap()]);
 }finally{await touch.close()}
 console.log("NAVIGATION_QA "+JSON.stringify(navChecks));
 assert.deepEqual(errors,[],"Browser JavaScript errors");
 console.log("QA_SUMMARY "+JSON.stringify({frames:results.length,slides:topics.length,results}));
}finally{await browser.close();server.close()}
