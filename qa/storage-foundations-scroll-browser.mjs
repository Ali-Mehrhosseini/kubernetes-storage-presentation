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
  const count=await page.locator("section.fs-scene").count();assert.equal(count,39);assert.equal(await page.evaluate(()=>StorageFoundationsDeck.isScrollView()),true);
  const current=()=>page.locator('section.fs-scene[data-active="true"]');
  const go=async(n)=>{await page.evaluate(n=>{StorageFoundationsGo(n)},n);await page.waitForFunction(n=>document.body.dataset.current===String(n),n)};
  const scenes=await page.locator("section.fs-scene").evaluateAll(els=>els.map(e=>({id:e.dataset.stage,beat:e.dataset.beat})));const order=scenes.map(s=>s.id);assert.equal(order[0],"block-intro");for(const [a,b] of [["file-intro","local"],["object-intro","shop-start"],["shop-start","growth"]])assert.equal(order.indexOf(b),order.indexOf(a)+1);
  for(let n=0;n<count;n++){await go(n);const s=current();assert.equal(await s.count(),1);await page.waitForTimeout(70);const model=scenes[n];if(["interface","object"].includes(model.id)){assert.equal(await s.locator(".focus-world").count(),1);await page.screenshot({path:resolve(out,viewport.width+"-"+model.id+"-focus-entry.png")});continue}assert.equal(await s.locator(".fs-cue").count(),3);assert.equal(await s.locator(".fs-cue span").count(),0);const cueAudit=await s.evaluate(e=>{const c=e.querySelector(".fs-cues"),d=e.querySelector(".fs-diagram"),a=e.querySelector(".fs-actions"),r=c.getBoundingClientRect();return {diagramClear:d.getBoundingClientRect().bottom<=r.top+1,actionsClear:a.getBoundingClientRect().height===0||r.bottom<=a.getBoundingClientRect().top+1,overflow:[...c.querySelectorAll(".fs-cue")].some(x=>x.scrollWidth>x.clientWidth+1)}});assert.ok(cueAudit.diagramClear&&cueAudit.actionsClear&&!cueAudit.overflow,JSON.stringify(cueAudit));if(model.id==="shared"&&model.beat==="2")assert.match(await s.textContent(),/Last read: Paid/);if(model.id==="api"&&model.beat==="2")assert.match(await s.textContent(),/Image received/);if(model.id==="update")assert.equal(await s.locator('[data-updated=true]').count(),model.beat==="2"?8:1);
   const audit=await s.evaluate(e=>{const svg=e.querySelector("svg.diagram"),b=svg.viewBox.baseVal;return [...svg.querySelectorAll("text")].filter(t=>{const r=t.getBBox();return r.x<b.x-2||r.y<b.y-2||r.x+r.width>b.x+b.width+2||r.y+r.height>b.y+b.height+2}).map(t=>t.textContent)});assert.deepEqual(audit,[],JSON.stringify(model));
   if(model.id==="shop-start"){assert.deepEqual(await s.locator("[data-product-photo]").evaluateAll(els=>els.map(e=>e.dataset.productPhoto)),["shirt.jpg","shoe.jpg","watch.jpg","bag.jpg","hat.jpg"]);assert.match(await s.textContent(),/100 products/);assert.match(await s.textContent(),/NFS server/);}
   if(model.id==="growth"){assert.equal(await page.locator('section[data-stage="growth"]').count(),1);await s.locator('[data-lesson-action="scale"][data-value="100000000"]').click();assert.match(await s.textContent(),/200 TB/);}
   if(model.id==="conflict"){
    assert.equal(await page.locator('section[data-stage="conflict"]').count(),1);
    const block=s.locator('[data-conflict-block="3"]'),advance=s.locator('[data-lesson-action="conflict"][data-value="advance"]'),state=n=>s.locator('[data-conflict-state="'+n+'"]');
    assert.equal(await block.getAttribute("data-value"),"Free");await advance.click();await s.locator('[data-conflict-pending="1"]').waitFor();assert.equal(await block.getAttribute("data-value"),"Free");
    const sample=()=>s.locator("[data-conflict-packet]").evaluate(e=>{const m=e.getCTM();return [m.e,m.f]});const a=await sample();await page.waitForTimeout(200);assert.notDeepEqual(a,await sample());await state(1).waitFor();assert.equal(await block.getAttribute("data-value"),"Invoice");
    await advance.click();await s.locator('[data-conflict-pending="2"]').waitFor();assert.equal(await block.getAttribute("data-value"),"Invoice");await state(2).waitFor();assert.equal(await block.getAttribute("data-value"),"Photo");assert.match(await s.textContent(),/corrupted metadata/);await page.screenshot({path:resolve(out,viewport.width+"-conflict-final.png")});await s.locator('[data-lesson-action="conflict"][data-value="reset"]').click();assert.equal(await block.getAttribute("data-value"),"Free");
   }
   if(model.id==="server"){
    assert.equal(await page.locator('section[data-stage="nfs"]').count(),0);assert.equal(await page.locator('section[data-stage="server"]').count(),1);assert.match(await s.textContent(),/NFS server/);assert.equal(await s.locator("svg text").filter({hasText:/^NFS client$/}).count(),2);
    const state=phase=>s.locator('[data-server-phase="'+phase+'"]'),owners=()=>s.locator("[data-server-block]").evaluateAll(els=>els.map(e=>Number(e.dataset.owner)));
    await s.locator('[data-lesson-action="serverFlow"][data-value="replay"]').click();await state("request").waitFor();assert.deepEqual(await owners(),Array(8).fill(-1));
    const sample=()=>s.locator('[data-server-packet^="request-"]').evaluateAll(els=>els.map(e=>{const m=e.getCTM();return [m.e,m.f]}));const p=await sample();await page.waitForTimeout(220);assert.notDeepEqual(p,await sample());await state("allocate").waitFor();assert.deepEqual(await owners(),Array(8).fill(-1));await state("write").waitFor();assert.deepEqual(await owners(),Array(8).fill(-1));await state("stored").waitFor();assert.deepEqual(await owners(),[-1,-1,-1,0,-1,1,-1,-1]);
    const endpoint=await s.evaluate(e=>[3,5].map((n,i)=>{const block=e.querySelector('[data-server-block="'+n+'"] > rect').getBBox(),path=e.querySelector('[data-flow-id="server-write-'+i+'"] > path'),end=path.getPointAtLength(path.getTotalLength());return {gap:block.y-end.y,offset:Math.abs(end.x-block.x-block.width/2)}}));assert.ok(endpoint.every(v=>v.gap===6&&v.offset<.1));
    const stream=()=>s.locator(".connector-payload").evaluateAll(els=>els.map(e=>{const m=e.getCTM();return [m.e,m.f]}));const first=await stream();assert.ok(first.length>0);await page.waitForTimeout(250);assert.notDeepEqual(first,await stream());await page.screenshot({path:resolve(out,viewport.width+"-server-two-files.png")});await s.locator('[data-lesson-action="serverFlow"][data-value="reset"]').click();assert.deepEqual(await owners(),Array(8).fill(-1));
   }
   if(model.id==="rw"){assert.equal(await page.locator('section[data-stage="rw"]').count(),1);const block=s.locator('[data-block="3"]'),read=s.locator('[data-lesson-action="block"][data-value="read"]'),write=s.locator('[data-lesson-action="block"][data-value="write"]'),reset=s.locator('[data-lesson-action="block"][data-value="reset"]');
    assert.equal(await block.getAttribute("data-value"),"45");await read.click();await s.locator('[data-rw-phase="request"]').waitFor();assert.equal(await block.getAttribute("data-value"),"45");const position=()=>s.locator("[data-rw-packet]").evaluate(e=>{const m=e.getCTM();return [m.e,m.f]});const p1=await position();await page.waitForTimeout(200);const p2=await position();assert.ok(p2[1]>p1[1],"READ request moves toward block");await s.locator('[data-rw-phase="response"]').waitFor();const r1=await position();await page.waitForTimeout(200);const r2=await position();assert.ok(r2[1]<r1[1],"READ response moves toward OS");await s.locator('[data-rw-phase="done"]').waitFor();assert.match(await s.textContent(),/Received: 45/);
    await write.click();await s.locator('[data-rw-phase="request"]').waitFor();assert.equal(await block.getAttribute("data-value"),"45");await s.locator('[data-rw-phase="response"]').waitFor();assert.equal(await block.getAttribute("data-value"),"78");await s.locator('[data-rw-phase="done"]').waitFor();assert.match(await s.textContent(),/Write completed/);await read.click();await s.locator('[data-rw-phase="done"]').waitFor();assert.match(await s.textContent(),/Received: 78/);const stream=()=>s.locator("[data-rw-stream] .connector-payload").evaluateAll(els=>els.map(e=>{const m=e.getCTM();return [m.e,m.f]}));const before=await stream();assert.ok(before.length>=4);await page.waitForTimeout(300);const after=await stream();assert.notDeepEqual(before,after,"Continuous data packets keep moving after completion");await page.waitForTimeout(1800);assert.notDeepEqual(after,await stream(),"Stream continues beyond initial request and response");await s.locator('[data-lesson-action="block"][data-value="stop"]').click();assert.equal(await s.locator("[data-rw-stream]").count(),0);assert.equal(await block.getAttribute("data-value"),"78");await page.screenshot({path:resolve(out,viewport.width+"-rw-78.png")});await reset.click();assert.equal(await block.getAttribute("data-value"),"45");}
   if(model.id==="remote"){
    const select=mode=>s.locator('[data-lesson-action="remoteMode"][data-value="'+mode+'"]').click();
    for(const mode of ["local","remote"]){await select(mode);assert.equal(await s.locator("[data-storage-mode]").getAttribute("data-storage-mode"),mode);
     const geometry=await s.evaluate((e,mode)=>{const svg=e.querySelector("svg.diagram"),block=svg.querySelector('[data-'+mode+'-block="3"] > rect').getBBox(),p=svg.querySelector('[data-flow-id="'+mode+'-block3"] > path'),end=p.getPointAtLength(p.getTotalLength());return {gap:block.y-end.y,offset:Math.abs(end.x-block.x-block.width/2),packetCount:svg.querySelectorAll(".connector-payload").length}},mode);
     assert.ok(geometry.gap>=5&&geometry.gap<=7&&geometry.offset<.1&&geometry.packetCount>0,JSON.stringify(geometry));
     const sample=()=>s.locator(".connector-payload").evaluateAll(els=>els.map(e=>{const m=e.getCTM();return [m.e,m.f]}));const a=await sample();await page.waitForTimeout(300);const b=await sample();assert.notDeepEqual(a,b);await page.waitForTimeout(1000);await page.screenshot({path:resolve(out,viewport.width+"-remote-"+mode+".png")});
    }await select("local");
   }
   if(model.id==="allocation"){
    assert.equal(await page.locator('section[data-stage="allocation"]').count(),1);
    const cueText=await s.locator(".fs-cue").allTextContents();assert.deepEqual(cueText,["Filesystem metadata","Block allocation","Non-contiguous blocks"]);
    const title=await s.locator(".fs-title").textContent();assert.equal(title,"A filesystem maps files to blocks");
    for(let j=0;j<3;j++){
     await s.locator('[data-lesson-action="fileSelect"][data-value="'+j+'"]').click();
     const expected=[[1,2,9],[4,5,6],[11,12,14,15]][j],targets=await s.locator("[data-allocation-target]").evaluateAll(els=>els.map(e=>Number(e.dataset.allocationTarget)));assert.deepEqual(targets,expected);
     assert.deepEqual(await s.locator(".fs-cue").allTextContents(),cueText);
     assert.equal(await s.locator(".fs-title").textContent(),title);
     const audit=await s.evaluate(e=>{const svg=e.querySelector("svg.diagram");return [...svg.querySelectorAll("[data-allocation-target]")].map(g=>{const id=g.dataset.allocationTarget,block=svg.querySelector('[data-block="'+id+'"] rect'),box=block.getBBox(),shaft=svg.querySelector('[data-flow-id="allocation-block-'+id+'"] > path'),end=shaft.getPointAtLength(shaft.getTotalLength());return {id,gap:box.y-end.y,center:Math.abs(end.x-box.x-box.width/2),motions:g.querySelectorAll("animateMotion").length}})});assert.ok(audit.every(a=>a.gap>=5&&a.gap<=7&&a.center<.1&&a.motions>0),JSON.stringify(audit));
     const sample=()=>s.locator("[data-allocation-target] .connector-payload").evaluateAll(els=>els.map(e=>{const m=e.getCTM();return [m.e,m.f]}));const a=await sample();await page.waitForTimeout(300);const b=await sample();assert.notDeepEqual(a,b,"Allocation payloads must move");
     await page.screenshot({path:resolve(out,viewport.width+"-allocation-selection-"+j+".png")});
    }
    await s.locator('[data-lesson-action="fileSelect"][data-value="0"]').click();
   }
   if(model.id==="stack"){const sample=()=>s.evaluate(e=>{const svg=e.querySelector("svg.diagram");return {t:svg.getCurrentTime(),p:[...svg.querySelectorAll(".connector-payload")].map(e=>{const m=e.getCTM();return [m.e,m.f]})}});const a=await sample();await page.waitForTimeout(270);const b=await sample();assert.ok(b.t>a.t&&JSON.stringify(a.p)!==JSON.stringify(b.p),"Packets move");}
   await page.waitForTimeout(1000);await page.screenshot({path:resolve(out,viewport.width+"-scroll-"+model.id+"-"+model.beat+".png")});
  }
  await go(0);await page.locator("[data-next]").click();await page.waitForFunction(()=>document.body.dataset.current==="1");await page.locator("[data-prev]").click();await page.waitForFunction(()=>document.body.dataset.current==="0");
  await go(8);await page.locator("[data-mode]").click();await page.waitForFunction(()=>document.body.dataset.view==="slide"&&document.body.dataset.current==="8");await page.locator("[data-mode]").click();await page.waitForFunction(()=>document.body.dataset.view==="scroll"&&document.body.dataset.current==="8");
 }
 await page.goto(origin+"/present.html?topic=storage-types");await page.frameLocator("#slide-frame").locator("body[data-ready=true]").waitFor();assert.deepEqual(errors,[]);console.log("STORAGE FOUNDATIONS SCROLL QA PASS");
}finally{await browser.close();server.close()}
