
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
const topics=[["write-operation",5],["thin-provisioning",4],["engine-architecture",4],["read-operation",5],["write-latency",4],["replica-failure",4],["control-data",5],["ring-buffer",14]];
const url=id=>"http://127.0.0.1:8765/slides/"+(id==="ring-buffer"?"networking":"longhorn")+"/"+id+".html";
const pause=ms=>page.waitForTimeout(ms);
async function ready(id,embedded=true){await page.goto(url(id)+(embedded?"?embed=1":""));await page.locator(".stage .arch-split").waitFor();await page.waitForFunction(()=>!document.body.classList.contains("fallback"));await pause(200)}
async function measure(){return page.evaluate(()=>{let s=document.querySelector(".stage"),p=document.querySelector(".arch-split"),d=document.querySelector(".arch-pane"),e=document.querySelector(".arch-explanation"),n=document.querySelector(".note"),svg=document.querySelector(".labdiagram svg");return {ratio:Math.round(d.clientHeight/(p.clientHeight||1)*100),panel:e.clientHeight,note:n.scrollHeight,diagram:svg.getBoundingClientRect().height,stage:s.getBoundingClientRect().height,mode:p.dataset.mode,step:document.querySelector(".counter").textContent}})}
async function setControls(p,show){const button=p.locator(".control-edge");if((await button.getAttribute("aria-expanded"))!==String(show))await button.click();await p.locator(".stage[data-controls="+(show?"shown":"hidden")+"]").waitFor();await p.locator(".presentation-footer").waitFor({state:"visible"});await p.locator(".presentation-settings").waitFor({state:show?"visible":"hidden"});assert.equal(await button.getAttribute("aria-expanded"),String(show))}
async function capture(name){await setControls(page,false);await page.mouse.move(640,360);await pause(100);await page.screenshot({path:resolve(out,name+".png"),animations:"disabled"})}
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
   const n=c.pathLength(a.getAttribute("path")),[start,end]=a.getAttribute("keyPoints").split(";").map(Number);
   if(a.getAttribute("repeatCount")!=="indefinite"||start!==0||!Number.isFinite(end)||Math.abs(n*(1-end)-c.geometry.packetEndClearance)>.01)issues.push("payload does not cover the full visible connector");
  }
  if(matchMedia("(prefers-reduced-motion: reduce)").matches&&[...svg.querySelectorAll(".connector-payload")].some(g=>getComputedStyle(g).display!=="none"))issues.push("reduced motion payload visible");
  return issues;
 });
 assert.deepEqual(report,[],"Connector geometry");
}
async function verifyRoutingGeometry(){
 const issues=await page.evaluate(async()=>{
  await document.fonts.ready;
  const svg=document.querySelector(".labdiagram svg[data-scene]");
  if(!svg)return [];
  const arch=window.StorageArchitecture;arch.layoutLabels(svg);
  const routes=[...svg.querySelectorAll("[data-flow-id]")].map(g=>({id:g.dataset.flowId,path:g.querySelector(".arch-wire").getAttribute("d"),element:g.querySelector(".arch-wire")}));
  const problems=arch.auditOrthogonalRoutes(routes);
  const obstacles=[];
  for(const node of svg.querySelectorAll("[data-component]")){
   const id=node.dataset.component;
   for(const e of node.querySelectorAll("[data-label-icon],[data-label-row] text,[data-label-badge]")){
    const b=e.getBBox();if(b.width&&b.height)obstacles.push({id:id+" label/icon",b,pad:5});
   }
   const rect=node.querySelector(".arch-node-box");
   if(rect)obstacles.push({id:id+" node interior",b:rect.getBBox(),pad:-3});
  }
  for(const r of routes){
   const length=r.element.getTotalLength(),hits=new Set();
   for(let i=0;i<=Math.ceil(length/1.5);i++){
    const p=r.element.getPointAtLength(Math.min(length,i*1.5));
    for(const {id,b,pad} of obstacles)
     if(p.x>b.x-pad&&p.x<b.x+b.width+pad&&p.y>b.y-pad&&p.y<b.y+b.height+pad)hits.add(id);
   }
   for(const id of hits)problems.push(r.id+" crosses "+id);
  }
  return problems;
 });
 assert.deepEqual(issues,[],"Directed routes must not overlap, cross, or cover rendered component labels/icons");
}

async function verifyLabelGeometry(){
 const report=await page.evaluate(async()=>{
  await document.fonts.ready;
  const svg=document.querySelector(".labdiagram svg");
  if(!svg)return ["missing SVG"];
  window.StorageArchitecture.layoutLabels(svg);
  const groups=[...svg.querySelectorAll("[data-label-block]")],issues=[];
  if(!groups.length&&document.body.dataset.topic!=="network-ring-buffer")issues.push("No measured component labels");
  for(const g of groups){
   const rows=[...g.querySelectorAll("[data-label-row]")],name=rows.map(r=>r.dataset.full).join(" / ");
   const x=Number(g.dataset.x),y=Number(g.dataset.y),w=Number(g.dataset.w),h=Number(g.dataset.h),left=Number(g.dataset.left),right=Number(g.dataset.right);
   const icon=g.querySelector("[data-label-icon]"),ib=icon?.getBBox();let previous=null;
   if(g.dataset.layoutReady!=="true")issues.push(name+": "+(g.dataset.layoutError||"layout incomplete"));
   if(ib&&(ib.width<21||ib.height<21||ib.x<x-1||ib.y<y-1||ib.x+ib.width>x+w+1||ib.y+ib.height>y+h+1))issues.push(name+": icon too small or outside component");
   for(const row of rows){
    const t=row.querySelector("text"),b=t.getBBox(),badge=row.querySelector("[data-label-badge]"),box=badge?badge.getBBox():b;
    if(!b.width||!b.height||b.x<left-.5||b.x+b.width>right+.5||box.y<y-.5||box.y+box.height>y+h+.5)issues.push(name+": label outside allocated space");
    if(ib&&box.x-(ib.x+ib.width)<11.5)issues.push(name+": insufficient icon/label gap");
    if(previous&&box.y-(previous.y+previous.height)<3.5)issues.push(name+": overlapping label rows");
    if(parseFloat(getComputedStyle(t).fontSize)+.1<Number(row.dataset.min))issues.push(name+": text below legibility minimum");
    previous=box;
   }
  }
  return issues;
 });
 assert.deepEqual(report,[],"Measured icon and typography geometry");
}
async function verifyRingSource(step){
 const issues=await page.evaluate(async step=>{
  await document.fonts.ready;
  const svg=document.querySelector(".labdiagram svg"),problems=[];
  const q=(sel,n)=>{const a=svg.querySelectorAll(sel).length;if(a!==n)problems.push(sel+": expected "+n+", got "+a)};
  const queue=(id,n,occupied)=>{q('[data-queue="'+id+'"] [data-slot]',n);q('[data-queue="'+id+'"] [data-occupied="true"]',occupied)};
  if(step===1){q("[data-incoming-packet]",4);queue("intro-rx",8,5)}
  if(step>=2&&step<=7){
   const expected=[[1,2,3,4,0,0,0,0],[1,2,3,4,5,6,0,0],[0,0,3,4,5,6,0,0],[0,0,3,4,5,6,7,8],[9,10,3,4,5,6,7,8],[9,10,0,0,5,6,7,8]][step-2];
   q("[data-ring-slot]",8);
   const packets=[...svg.querySelectorAll("[data-ring-slot]")].map(e=>Number(e.dataset.packet||0));
   if(JSON.stringify(packets)!==JSON.stringify(expected))problems.push("FIFO state mismatch");
  }
  if(step===8){queue("rx",5,3);queue("tx",5,3);for(const prefix of ["rx","tx"]){for(let i=0;i<3;i++){const p=svg.querySelector('[data-flow-id="'+prefix+i+'"] .arch-wire');if(!p){problems.push("Missing "+prefix+i);continue}const a=p.getPointAtLength(0),b=p.getPointAtLength(p.getTotalLength());if(prefix==="rx"?b.y<=a.y:b.y>=a.y)problems.push("Wrong "+prefix+" direction")}}}
  if(step===9){q("[data-descriptor]",4);q("[data-buffer]",4)}
  if(step===11)queue("qdisc-tx",6,4);
  const vb=svg.viewBox.baseVal;
  for(const t of svg.querySelectorAll("text")){const b=t.getBBox();if(b.x<vb.x-.5||b.y<vb.y-.5||b.x+b.width>vb.x+vb.width+.5||b.y+b.height>vb.y+vb.height+.5)problems.push("Text outside scene: "+t.textContent)}
  return problems;
 },step);
 assert.deepEqual(issues,[],"Source visual fidelity at ring step "+step);
}

async function verifyTeachingNotes(step,theme){
 const expected=[["1,000","800","200"],["4/8","slot 4"],["P1–P6","Slots 6 and 7"],["P3, P4","slot 2"],["slot 0","P7 and P8"],["8/8","P3"],["P5, P6, P7, P8, P9 and P10","slots 2 and 3"],["RX — Receive","TX — Transmit","CPU cores"],["DMA address","Descriptor 3"],["NAPI","Direct Memory Access"],["Qdisc","Physical network"],["FIFO, CoDel, FQ-CoDel","queuing delay"],["sudo ethtool -g eth0","RX: 4096","RX: 512"],["512","Choose an answer"]][step-1];
 const summary=page.locator(".teaching-summary"),study=page.locator(".teaching-study");
 assert.ok(await summary.isVisible(),"Talk explanation missing");
 assert.ok(await summary.locator("p").count()>=2,"Talk mode needs meaningful explanation");
 assert.equal(await study.isVisible(),false);
 const before=await page.locator(".counter").textContent();
 await page.keyboard.press("e");
 await page.waitForFunction(()=>document.querySelector(".arch-split").dataset.mode==="explanation");
 assert.ok(await study.isVisible(),"Study explanation missing");
 assert.equal(await summary.isVisible(),false);
 const content=await study.textContent();
 for(const value of expected)assert.ok(content.includes(value),"Missing source teaching point: "+value+" at step "+step);
 const geometry=await page.evaluate(()=>{
  const panel=document.querySelector(".arch-explanation"),notes=panel.querySelector(".teaching-study");
  const bottom=notes.lastElementChild.getBoundingClientRect().bottom;
  panel.scrollTop=panel.scrollHeight;
  const last=notes.lastElementChild.getBoundingClientRect().bottom,limit=panel.getBoundingClientRect().bottom;
  const reachable=last<=limit+2;panel.scrollTop=0;
  return {reachable,width:panel.clientWidth,scrollWidth:panel.scrollWidth,bottom};
 });
 assert.ok(geometry.reachable,"Study notes must be scrollable through their final section");
 assert.ok(geometry.scrollWidth<=geometry.width+2,"Study content horizontal overflow");
 await page.screenshot({path:resolve(out,"ring-study-"+theme+"-"+step+".png")});
 await page.keyboard.press("e");
 await page.waitForFunction(()=>document.querySelector(".arch-split").dataset.mode==="split");
 assert.equal(await page.locator(".counter").textContent(),before,"Study mode changed step");
 assert.ok(await summary.isVisible());assert.equal(await study.isVisible(),false);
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
    await pause(120);await verifyConnectors();await verifyLabelGeometry();await verifyRoutingGeometry();if(id==="ring-buffer")await verifyRingSource(step);const m=await measure();
    assert.equal(m.mode,"split",id+" split layout");
    assert.ok(m.diagram>150,id+" visible diagram");
    assert.ok(m.note<=m.panel+4,id+" explanation clipped at "+step+" "+JSON.stringify(m));
    assert.ok(m.ratio>=45,id+" insufficient architecture area");
    await capture(theme+"-"+id+"-"+step);
    if(id==="ring-buffer")await verifyTeachingNotes(step,theme);
    results.push({theme,id,step,...m});
   }
   if(id==="ring-buffer"){await setControls(page,true);await page.locator('[data-lesson-action="answer"][data-value="B"]').click();assert.ok((await page.locator(".labdiagram").textContent()).includes("Correct"));await setControls(page,false);await page.keyboard.press("e");await page.waitForFunction(()=>document.querySelector(".arch-split").dataset.mode==="explanation");assert.ok((await page.locator(".teaching-study").textContent()).includes("Correct: B"));await page.keyboard.press("e");await page.waitForFunction(()=>document.querySelector(".arch-split").dataset.mode==="split")}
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


 // Intro must be genuinely dynamic with controls hidden, not just animated arrows.
 await page.emulateMedia({reducedMotion:"no-preference"});
 await ready("ring-buffer");
 await page.locator(".stage[data-controls=hidden]").waitFor();
 const live=()=>page.evaluate(()=>{
  const svg=document.querySelector(".labdiagram svg");
  const frames=[...svg.querySelectorAll("[data-intro-frame]")];
  const visible=frames.filter(g=>getComputedStyle(g).visibility==="visible");
  const g=visible[0],pulse=svg.querySelector(".connector-payload"),m=pulse?.getCTM();
  return {visible:visible.length,frame:Number(g?.dataset.introFrame),occupied:Number(g?.dataset.liveOccupied),arrived:Number(g?.dataset.liveArrivals),processed:Number(g?.dataset.liveProcessed),dropped:Number(g?.dataset.liveDropped),time:svg.getCurrentTime(),pulse:m?[m.e,m.f]:null};
 });
 const first=await live();
 await page.waitForFunction(()=>[...document.querySelectorAll("[data-intro-frame]")].some(g=>Number(g.dataset.introFrame)>0&&getComputedStyle(g).visibility==="visible"),{},{timeout:5000});
 const moving=await live();
 assert.equal(moving.visible,1);assert.ok(moving.time>first.time);
 assert.ok(moving.frame>0,"Queue occupancy/events advance while controls are hidden");
 assert.equal(moving.occupied,5+moving.arrived-moving.processed-moving.dropped);
 await verifyConnectors();
 // Seek the actual SVG timeline to its final full-ring/dropped state and next cycle.
 const replay=await page.evaluate(()=>{
  const svg=document.querySelector(".labdiagram svg"),frames=[...svg.querySelectorAll("[data-intro-frame]")],last=frames.at(-1),a=last.querySelector("animate"),dur=parseFloat(a.getAttribute("dur")),from=Number(a.getAttribute("keyTimes").split(";")[1]);
  svg.pauseAnimations();
  const state=()=>{const v=frames.filter(g=>getComputedStyle(g).visibility==="visible");return {count:v.length,occupied:Number(v[0]?.dataset.liveOccupied),dropped:Number(v[0]?.dataset.liveDropped)}};
  svg.setCurrentTime(dur*(from+1)/2);const full=state();
  svg.setCurrentTime(dur+.1);const restart=state();svg.unpauseAnimations();return {full,restart};
 });
 assert.deepEqual(replay.full,{count:1,occupied:8,dropped:1});
 assert.deepEqual(replay.restart,{count:1,occupied:5,dropped:0});
 await setControls(page,true);
 await page.getByRole("button",{name:"Stop / reset replay",exact:true}).click();
 assert.equal(await page.locator("[data-intro-frame]").count(),0);
 assert.equal(await page.locator(".connector-payload").count(),0);
 await page.getByRole("button",{name:"Play from start",exact:true}).click();
 assert.ok(await page.locator("[data-intro-frame]").count()>1);
 await setControls(page,false);
 await page.keyboard.press("ArrowDown");
 await page.waitForFunction(()=>document.querySelector(".counter").textContent.startsWith("Step 2 "));
 assert.equal(await page.locator("[data-intro-frame]").count(),0,"Old animation removed on stage transition");
 await page.keyboard.press("ArrowUp");
 await page.waitForFunction(()=>document.querySelector(".counter").textContent.startsWith("Step 1 "));
 assert.ok(await page.locator("[data-intro-frame]").count()>1);
 // Media preference changes and SVG style recalculation are asynchronous.
 // Inspect computed display and rendered static bounds, not SVG <g> locator
 // bounding-box visibility (which can include hidden animated descendants).
 await page.emulateMedia({reducedMotion:"reduce"});
 await page.waitForFunction(()=>{
  const live=document.querySelector(".ring-intro-live"),still=document.querySelector(".ring-intro-static");
  if(!live||!still||!matchMedia("(prefers-reduced-motion: reduce)").matches)return false;
  const box=still.getBoundingClientRect();
  return getComputedStyle(live).display==="none"&&getComputedStyle(still).display!=="none"&&getComputedStyle(still).visibility==="visible"&&box.width>0&&box.height>0&&[...document.querySelectorAll(".connector-payload")].every(e=>getComputedStyle(e).display==="none");
 },null,{timeout:5000});
 assert.equal(await page.locator('.ring-intro-static [data-slot][data-occupied="true"]').count(),5,"Static source queue preserved");
 await page.screenshot({path:resolve(out,"ring-reduced-motion.png")});
 await verifyConnectors();
 // A live preference change must restore the queue animation, without reloading.
 await page.emulateMedia({reducedMotion:"no-preference"});
 await page.waitForFunction(()=>{
  const live=document.querySelector(".ring-intro-live"),still=document.querySelector(".ring-intro-static");
  return live&&still&&getComputedStyle(live).display!=="none"&&getComputedStyle(still).display==="none";
 },null,{timeout:5000});
 await page.emulateMedia({reducedMotion:"reduce"});

 // Focused architecture lesson: verify semantic coverage and layer state.
 const focusScenes=[["request",3,1],["reconcile",9,4],["runtime",10,0],["attachment",4,1],["data",15,8]];
 for(const viewport of [{width:1280,height:720},{width:1920,height:1080},{width:900,height:600}]){
  await page.setViewportSize(viewport);
  for(const embedded of [false,true]){
   await ready("control-data",embedded);
   for(const [index,[id,nodeCount,flowCount]] of focusScenes.entries()){
    if(index)await page.keyboard.press("ArrowDown");
    await page.locator('.labdiagram svg[data-scene="'+id+'"]').waitFor();
    assert.equal(await page.locator(".labdiagram [data-component]").count(),nodeCount,id+" visible component count");
    assert.equal(await page.locator(".labdiagram [data-flow-id]").count(),flowCount,id+" relevant relationship count");
    assert.equal(await page.locator(".labdiagram .arch-flow-idle").count(),0,"No irrelevant faded paths");
    await verifyLabelGeometry();await verifyConnectors();await verifyRoutingGeometry();
    await capture("focused-"+id+"-"+viewport.width+"-"+embedded);
   }
   const step=await page.locator(".counter").textContent(),note=await page.locator(".note").textContent();
   await setControls(page,true);
   await page.getByRole("button",{name:"Full overview",exact:true}).click();
   await page.locator('.labdiagram svg[data-scene="overview"]').waitFor();
   assert.equal(await page.locator(".labdiagram [data-component]").count(),20,"Complete source component inventory");
   assert.equal(await page.locator(".labdiagram [data-flow-id]").count(),0,"Structure view has no edges");
   for(const [label,layer,count] of [["Management / setup","management",5],["Attachment / mount","attachment",1],["Application block I/O","data",8],["Structure only","structure",0]]){
    await page.getByRole("button",{name:label,exact:true}).click();
    assert.equal(await page.locator(".labdiagram [data-flow-id]").count(),count);
    assert.equal(await page.locator('.labdiagram [data-flow-id]:not([data-flow-layer="'+layer+'"])').count(),0,"Only selected layer is rendered");
    assert.equal(await page.locator(".labdiagram .connector-payload").count(),0,"Overview is static");
    assert.equal(await page.locator(".counter").textContent(),step);
    assert.equal(await page.locator(".note").textContent(),note);
    await verifyLabelGeometry();await verifyConnectors();await verifyRoutingGeometry();
    await page.screenshot({path:resolve(out,"overview-"+layer+"-"+viewport.width+"-"+embedded+".png")});
   }
   await page.getByRole("button",{name:"Current step",exact:true}).click();
   await page.locator('.labdiagram svg[data-scene="data"]').waitFor();
   assert.equal(await page.locator(".counter").textContent(),step);
   await page.getByRole("button",{name:"Full overview",exact:true}).click();
   await page.keyboard.press("ArrowUp");
   await page.locator('.labdiagram svg[data-scene="attachment"]').waitFor();
   await page.keyboard.press("Home");await page.locator('.labdiagram svg[data-scene="request"]').waitFor();
  }
 }
 await page.setViewportSize({width:1280,height:720});
 await page.goto("http://127.0.0.1:8765/present.html?topic=write");const pf=page.frameLocator("#slide-frame");await pf.locator(".stage[data-controls=hidden]").waitFor();await pf.locator(".presentation-footer").waitFor({state:"visible"});await pf.locator(".presentation-settings").waitFor({state:"hidden"});await page.screenshot({path:resolve(out,"presenter-hidden.png")});await pf.locator(".control-edge").click();await pf.locator(".presentation-footer").waitFor();await pf.locator(".presentation-settings").waitFor({state:"visible"});await page.screenshot({path:resolve(out,"presenter-shown.png")});
 await page.emulateMedia({reducedMotion:"no-preference"});await ready("read-operation");await page.keyboard.press("ArrowDown");await page.waitForFunction(()=>document.querySelector(".counter").textContent.startsWith("Step 2 "));await verifyConnectors();
 // Sample actual animated positions after multiple full cycles, rather than only testing markup.
 const streamSample=()=>page.evaluate(()=>{const svg=document.querySelector(".labdiagram svg");return [...svg.querySelectorAll(".connector-payload")].map(g=>{const m=g.getCTM();return {x:m.e,y:m.f,opacity:Number(getComputedStyle(g).opacity),path:g.querySelector("animateMotion").getAttribute("path")}})});
 const initial=await streamSample();assert.ok(initial.length>=2,"Read request has staggered packets");assert.equal(new Set(initial.map(p=>p.path)).size,1,"Only the active request path streams");
 await page.screenshot({path:resolve(out,"connector-motion-start.png")});await pause(4000);
 const samples=[];for(let i=0;i<8;i++){samples.push(await streamSample());await pause(137)}
 assert.ok(samples.every(s=>s.length===initial.length),"Stream count remains stable after multiple cycles");
 assert.ok(samples.every(s=>s.some(p=>p.opacity>.2)),"Stream remains visible after multiple cycles");
 assert.ok(samples.some(s=>s.some((p,i)=>Math.hypot(p.x-samples[0][i].x,p.y-samples[0][i].y)>1)),"Packets still move after multiple cycles");
 assert.equal((await measure()).step,"Step 2 of 5","Streaming does not advance the lesson");
 await capture("connector-motion-streaming");
 await page.keyboard.press("ArrowDown");await page.waitForFunction(()=>document.querySelector(".counter").textContent.startsWith("Step 3 "));await verifyConnectors();
 const nextStream=await streamSample();assert.ok(nextStream.length>0&&nextStream.every(p=>p.path!==initial[0].path),"Old request stream is removed on step change");
 assert.equal(new Set(nextStream.map(p=>p.path)).size,1,"Only the selected replica streams");
 // Verify the actual left and right routed streams, not just their metadata.
 // Seek SMIL to known distances on either side of each orthogonal bend.
 for(const replica of [0,2]){
  await setControls(page,true);await page.locator('[data-rep="'+replica+'"]').click();await page.waitForFunction(()=>document.querySelector(".counter").textContent.startsWith("Step 1 "));await page.keyboard.press("ArrowDown");await page.keyboard.press("ArrowDown");await page.waitForFunction(()=>document.querySelector(".counter").textContent.startsWith("Step 3 "));await verifyLabelGeometry();
  const geometry=await page.evaluate(()=>{
   const svg=document.querySelector(".labdiagram svg"),g=svg.querySelector(".connector-payload"),a=g?.querySelector("animateMotion");
   if(!a)return {errors:["missing stream"]};
   const path=document.createElementNS("http://www.w3.org/2000/svg","path");path.setAttribute("d",a.getAttribute("path"));
   const length=path.getTotalLength(),[start,end]=a.getAttribute("keyPoints").split(";").map(Number),dur=parseFloat(a.getAttribute("dur")),begin=parseFloat(a.getAttribute("begin")),travel=(end-start)*length;
   const errors=[],saved=svg.getCurrentTime();svg.pauseAnimations();
   try{
    for(const distance of [4,27,35,travel-40,travel-20,travel-4].filter(d=>d>=0&&d<=travel)){
     svg.setCurrentTime(begin+dur*(2+distance/travel));
     const m=svg.getCTM().inverse().multiply(g.getCTM()),expected=path.getPointAtLength(distance+start*length);
     if(Math.hypot(m.e-expected.x,m.f-expected.y)>1.5)errors.push("stream leaves routed path at "+distance);
     if(Number(getComputedStyle(g).opacity)<.5)errors.push("stream invisible at "+distance);
    }
    const wire=[...svg.querySelectorAll("path[marker-end]")].find(p=>p.getAttribute("d")===a.getAttribute("path"));
    const idle=[...svg.querySelectorAll("path[marker-end]")].filter(p=>p.getAttribute("stroke")==="#94a3b8"&&p.getAttribute("d").startsWith("M600 269"));
    if(!wire||idle.some(p=>!(p.compareDocumentPosition(wire)&Node.DOCUMENT_POSITION_FOLLOWING)))errors.push("idle branch covers active route");
   }finally{svg.setCurrentTime(saved);svg.unpauseAnimations()}
   return {errors};
  });
  assert.deepEqual(geometry.errors,[],"Full-path stream geometry for replica "+(replica+1));
 }
 await capture("connector-motion-full-route");
 // Navigation regression: test initial, intermediate and final animation steps.
 const navChecks=[];
 // The shared renderer is exercised on eight lessons, but the default
 // syllabus contains additional Kubernetes, Ceph and storage pages.
 // Derive expected adjacency and ordinals from the checked-out catalog.
 const catalogScope={};new Function("window",await readFile(resolve(root,"scripts/chapters.js"),"utf8"))(catalogScope);
 const catalog=catalogScope.StorageChapters.flatMap(ch=>ch.slides).filter(p=>!p.profileOnly);
 assert.ok(catalog.length>=topics.length,"Catalog must retain the tested lessons");
 assert.equal(new Set(catalog.map(p=>p.id)).size,catalog.length,"Default topic IDs must be unique");
 const catalogURL=entry=>new URL(entry.path,"http://127.0.0.1:8765/").href;
 const catalogEntry=id=>{const entry=catalog.find(p=>catalogURL(p)===url(id));assert.ok(entry,"Missing registered lesson: "+id);return entry};
 const ordinal=entry=>(catalog.indexOf(entry)+1)+" / "+catalog.length;
 const knownSteps=entry=>topics.find(([id])=>url(id)===catalogURL(entry))?.[1];
 async function expectDestination(entry){
  await page.waitForLoadState("domcontentloaded");
  assert.ok(await page.title(),"Destination must have a document title: "+entry.id);
  if(entry.path.startsWith("drafts/")){
   await page.locator(".reveal .slides section, .reveal .scroll-page section").first().waitFor({state:"attached"});
  }else{
   await page.locator(".presentation-footer").waitFor();
   await page.waitForFunction(()=>!document.body.classList.contains("fallback"));
   assert.equal(await page.locator(".page-count").textContent(),ordinal(entry));
   if(knownSteps(entry))assert.equal(await page.locator(".counter").textContent(),"Step 1 of "+knownSteps(entry));
  }
 }
 async function verifyNavigationGeometry(p){
  await setControls(p,true);
  const checks=await p.evaluate(()=>{
   const footer=document.querySelector(".presentation-footer"),links=[...footer.querySelectorAll(".slide-link")];
   const counters=[...document.querySelectorAll(".counter,.page-count")];
   const overlap=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
   return {nativeVisible:[...document.querySelectorAll(".reveal>.slide-number")].some(n=>getComputedStyle(n).display!=="none"&&n.getBoundingClientRect().width>0),counterPassive:counters.every(n=>getComputedStyle(n).pointerEvents==="none"),links:links.map(n=>{const r=n.getBoundingClientRect(),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return {label:n.textContent,hit:!!hit&&n.contains(hit),overlap:counters.some(c=>overlap(r,c.getBoundingClientRect()))}})};
  });
  assert.equal(checks.nativeVisible,false);assert.equal(checks.counterPassive,true);
  for(const l of checks.links){assert.equal(l.hit,true,JSON.stringify(l));assert.equal(l.overlap,false,JSON.stringify(l));}
 }
 for(const [id,count] of topics){
  const entry=catalogEntry(id),idx=catalog.indexOf(entry),prev=catalog[idx-1],next=catalog[idx+1];
  for(const step of [...new Set([1,Math.min(2,count),count])]){
   await ready(id,false);
   for(let n=1;n<step;n++)await page.keyboard.press("ArrowDown");
   await page.waitForFunction(n=>document.querySelector(".counter").textContent.startsWith("Step "+n+" "),step);
   await verifyNavigationGeometry(page);
   assert.equal(await page.locator(".page-count").textContent(),ordinal(entry));
   assert.equal(await page.locator(".topic-slide-number,.topic-position").count(),0);
   if(step===2)await page.screenshot({path:resolve(out,"navigation-"+id+".png")});
   if(prev)assert.equal(await page.getByRole("link",{name:/^Previous slide:/}).evaluate(a=>a.href),catalogURL(prev));
   else assert.equal(await page.locator(".slide-disabled[aria-label='Previous slide']").count(),1);
   if(next){
    assert.equal(await page.getByRole("link",{name:/^Next slide:/}).evaluate(a=>a.href),catalogURL(next));
    await Promise.all([page.waitForURL(catalogURL(next)),page.getByRole("link",{name:/^Next slide:/}).click()]);
    await expectDestination(next);
    if(!next.path.startsWith("drafts/")){
     await setControls(page,true);
     await Promise.all([page.waitForURL(url(id)),page.getByRole("link",{name:/^Previous slide:/}).click()]);
     await expectDestination(entry);
    }else{
     // Standalone decks have their own chapter controls, not this footer.
     // Return to the shared lesson before checking its keyboard navigation.
     await page.goBack();await page.waitForURL(url(id));await page.locator(".presentation-footer").waitFor();
    }
   }else assert.equal(await page.locator(".slide-disabled[aria-label='Next slide']").count(),1);
   if(prev){await page.waitForFunction(()=>!!document.querySelector(".stage"));await Promise.all([page.waitForURL(catalogURL(prev)),page.keyboard.press("ArrowLeft")]);await expectDestination(prev);}
   navChecks.push({id,step,position:ordinal(entry),previous:prev?.id,next:next?.id});
  }
 }
 // The actual first/last catalog pages must disable outward navigation.
 for(const [edge,direction] of [[catalog[0],"Previous"],[catalog.at(-1),"Next"]]){
  await page.goto(catalogURL(edge));await expectDestination(edge);
  assert.equal(await page.locator(".slide-disabled[aria-label='"+direction+" slide']").count(),1);
 }
 await page.setViewportSize({width:1920,height:1080});await ready("control-data",true);
 await page.mouse.move(960,1000);assert.equal(await page.locator(".stage").getAttribute("data-controls"),"hidden");await verifyNavigationGeometry(page);
 await page.screenshot({path:resolve(out,"navigation-embedded-1920.png")});
 await page.setViewportSize({width:1280,height:720});await ready("write-operation",false);
 await page.keyboard.press("ArrowDown");await page.waitForFunction(()=>document.querySelector(".counter").textContent.startsWith("Step 2 "));
 await Promise.all([page.waitForURL(url("thin-provisioning")),page.keyboard.press("PageDown")]);
 await page.locator(".stage").waitFor();
 await Promise.all([page.waitForURL(url("write-operation")),page.keyboard.press("PageUp")]);
 await page.goto("http://127.0.0.1:8765/present.html?topic=write");
 const frame=page.frameLocator("#slide-frame");await frame.locator(".stage").waitFor();
 await frame.locator("body:not(.fallback)").waitFor();
 await frame.locator(".labdiagram").click({position:{x:150,y:100}});
 await page.keyboard.press("ArrowDown");await frame.locator(".counter").filter({hasText:"Step 2 "}).waitFor({state:"attached"});
 await frame.locator(".labdiagram").click({position:{x:150,y:100}});
 await page.keyboard.press("ArrowDown");await frame.locator(".counter").filter({hasText:"Step 3 "}).waitFor({state:"attached"});
 await frame.locator(".control-edge").click();await frame.getByRole("link",{name:/^Next slide:/}).click();await frame.locator(".page-count").filter({hasText:ordinal(catalogEntry("thin-provisioning"))}).waitFor({state:"attached"});
 await frame.locator(".control-edge").click();await frame.getByRole("link",{name:/^Previous slide:/}).click();await frame.locator(".page-count").filter({hasText:ordinal(catalogEntry("write-operation"))}).waitFor({state:"attached"});
 const touch=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:1});
 try{
  await touch.route("https://cdn.jsdelivr.net/npm/reveal.js@5.1.0/dist/**",async route=>{const name=new URL(route.request().url()).pathname.split("/dist/").pop();await route.fulfill({path:resolve(root,"node_modules/reveal.js/dist",name),contentType:mime[extname(name)]||"application/octet-stream"})});
  const p=await touch.newPage();p.on("pageerror",e=>errors.push(String(e)));
  await p.goto(url("write-operation")+"?embed=1");await p.locator(".stage").waitFor();await p.waitForFunction(()=>!document.body.classList.contains("fallback"));
  await verifyNavigationGeometry(p);await p.screenshot({path:resolve(out,"navigation-touch.png")});
  await Promise.all([p.waitForURL(url("thin-provisioning")+"?embed=1"),p.getByRole("link",{name:/^Next slide:/}).tap()]);
 }finally{await touch.close()}

 // Optional settings collapse explicitly; essential navigation remains visible.
 const focusResults=[];
 for(const viewport of [{width:1280,height:720},{width:1920,height:1080},{width:900,height:600}]){
  await page.setViewportSize(viewport);
  for(const embedded of [false,true]){
   await ready("engine-architecture",embedded);
   await page.locator(".stage[data-controls=hidden]").waitFor();
   const hidden=await measure();
   assert.equal(await page.locator(".arch-tools").isVisible(),false);
   assert.equal(await page.locator(".presentation-footer").isVisible(),true,"Essential navigation stays visible");
   assert.equal(await page.locator(".counter").isVisible(),true,"Step counter stays visible");
   assert.equal(await page.locator(".presentation-settings").isVisible(),false,"Only optional settings collapse");
   await page.mouse.move(viewport.width*.8,viewport.height*.2);
   await pause(100);assert.equal(await page.locator(".stage").getAttribute("data-controls"),"hidden");
   await page.keyboard.press("ArrowDown");await page.waitForFunction(()=>document.querySelector(".counter").textContent.startsWith("Step 2 "));
   await page.screenshot({path:resolve(out,"focus-hidden-"+viewport.width+"-"+embedded+".png")});
   await setControls(page,true);await pause(150);
   const shown=await measure();
   assert.ok(hidden.diagram>=shown.diagram-2,"Hidden chrome must reclaim diagram area");
   const geometry=await page.evaluate(()=>{
    const r=document.querySelector(".arch-tools").getBoundingClientRect(),s=document.querySelector(".labdiagram").getBoundingClientRect();
    return {toolBottom:r.bottom,diagramTop:s.top,slideCounters:[...document.querySelectorAll(".page-count,.topic-slide-number,.topic-position,#position")].filter(e=>e.getBoundingClientRect().width>0).length};
   });
   assert.ok(geometry.toolBottom<=geometry.diagramTop+1,"Toolbar must not cover diagram");
   assert.equal(geometry.slideCounters,1);
   await page.screenshot({path:resolve(out,"focus-shown-"+viewport.width+"-"+embedded+".png")});
   await setControls(page,false);
   assert.equal((await measure()).step,"Step 2 of 4");
   await page.keyboard.press("c");assert.equal(await page.locator(".control-edge").getAttribute("aria-expanded"),"true");
   await page.keyboard.press("c");assert.equal(await page.locator(".control-edge").getAttribute("aria-expanded"),"false");
   focusResults.push({viewport,embedded,hiddenDiagram:hidden.diagram,shownDiagram:shown.diagram});
  }
 }
 console.log("FOCUS_QA "+JSON.stringify(focusResults));

 console.log("NAVIGATION_QA "+JSON.stringify(navChecks));
 assert.deepEqual(errors,[],"Browser JavaScript errors");
 console.log("QA_SUMMARY "+JSON.stringify({frames:results.length,slides:topics.length,results}));
}catch(error){await page.screenshot({path:resolve(out,"shared-failure.png")}).catch(()=>{});throw error}finally{await browser.close();server.close()}
