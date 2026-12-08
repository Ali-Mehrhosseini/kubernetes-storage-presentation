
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

async function verifyConnectors(){
 const report=await page.evaluate(()=>{
  const svg=document.querySelector(".labdiagram svg"),c=window.StorageArchitecture.connector,issues=[];
  if(!svg||!c)return ["shared renderer unavailable"];
  for(const p of svg.querySelectorAll("path[marker-end]")){
   const id=p.getAttribute("marker-end").match(/#([^)]+)/)?.[1],m=id?svg.querySelector('[id="'+id+'"]'):null;
   if(!m||m.getAttribute("markerUnits")!=="userSpaceOnUse"||Number(m.getAttribute("refX"))!==14)issues.push("marker geometry "+id);
   if(parseFloat(getComputedStyle(p).strokeWidth)>3.21)issues.push("oversized connector "+id);
   const length=p.getTotalLength(),pattern=p.style.strokeDasharray.split(/[ ,]+/).map(parseFloat),visibleEnd=pattern.slice(0,-1).reduce((a,b)=>a+b,0);
   if(!Number.isFinite(visibleEnd)||Math.abs(visibleEnd-Math.max(0,length-c.geometry.shaftTrim))>.2)issues.push("shaft trim "+id);
  }
  for(const a of svg.querySelectorAll(".connector-payload animateMotion")){
   const n=c.pathLength(a.getAttribute("path")),end=Number(a.getAttribute("keyPoints")?.split(";")[1]);
   if(a.getAttribute("repeatCount")!=="1"||!Number.isFinite(end)||n*(1-end)<25.9)issues.push("payload overlaps arrow zone");
  }
  if(matchMedia("(prefers-reduced-motion: reduce)").matches&&[...svg.querySelectorAll(".connector-payload")].some(g=>getComputedStyle(g).display!=="none"))issues.push("reduced motion payload visible");
  return issues;
 });
 assert.deepEqual(report,[],"Connector geometry");
}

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
    await pause(120);await verifyConnectors();const m=await measure();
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
 await page.emulateMedia({reducedMotion:"no-preference"});await ready("engine-architecture");await page.keyboard.press("ArrowDown");await page.keyboard.press("ArrowDown");await page.waitForFunction(()=>document.querySelector(".counter").textContent.startsWith("Step 3 "));await verifyConnectors();await page.screenshot({path:resolve(out,"connector-motion-start.png")});await pause(650);await page.screenshot({path:resolve(out,"connector-motion-mid.png")});await pause(1800);assert.ok(await page.locator(".connector-payload").evaluateAll(gs=>gs.every(g=>getComputedStyle(g).visibility==="hidden")),"payloads finish and disappear");await capture("connector-motion-end");
 assert.deepEqual(errors,[],"Browser JavaScript errors");
 console.log("QA_SUMMARY "+JSON.stringify({frames:results.length,slides:topics.length,results}));
}finally{await browser.close();server.close()}
