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
  const count=await page.locator("section.fs-scene").count();assert.equal(count,35);assert.equal(await page.evaluate(()=>StorageFoundationsDeck.isScrollView()),true);
  const current=()=>page.locator('section.fs-scene[data-active="true"]');
  const go=async(n)=>{await page.evaluate(n=>{StorageFoundationsGo(n)},n);await page.waitForFunction(n=>document.body.dataset.current===String(n),n)};
  const scenes=await page.locator("section.fs-scene").evaluateAll(els=>els.map(e=>({id:e.dataset.stage,beat:e.dataset.beat})));const order=scenes.map(s=>s.id);assert.deepEqual(order,["overview","basics","block-intro","ssd","rw","format-mount","files","allocation","stack","remote","block-apps","file-basics","file-intro","local","conflict","server","shared","ownership","k8s","file-apps","shop-start","growth","object-intro","object","bucket","interface","api","distributed","object-apps","update","compare","shop","tech","quiz","rule"]);
  for(let n=0;n<count;n++){await go(n);const s=current();assert.equal(await s.count(),1);await page.waitForTimeout(70);const model=scenes[n];if(model.id==="remote"){
     assert.equal(await s.locator(".rv-slide").count(),1);assert.equal(await s.locator(".fs-focus-marker").count(),4);assert.equal(await page.locator('section[data-stage="remote"]').count(),1);
     const phase=async p=>{await page.evaluate(([n,p])=>StorageFoundationsGo(n,p),[n,p]);await page.waitForFunction(p=>document.querySelector('section[data-stage="remote"] .rv-slide').dataset.step===String(p),p);await page.waitForTimeout(900)};
     for(const p of [0,1,2,3,4,3,2,1,0]){await phase(p);const m=await s.evaluate(e=>{const r=e.querySelector(".rv-slide"),h=r.querySelector(".teacher-hud"),w=r.querySelector(".camera-world");return {step:Number(r.dataset.step),hud:h.classList.contains("open"),scale:Number(w.style.getPropertyValue("--cam-scale")),words:r.querySelector(".hud-explanation").textContent.trim().split(/\s+/).length,facts:r.querySelectorAll(".hud-fact").length,sharp:!w.contains(h)}});assert.equal(m.step,p);assert.equal(m.hud,p>0&&p<4);assert.equal(m.sharp,true);assert.ok(m.scale===[1,1.65,1.58,1.48,1][p]);if(m.hud){assert.ok(m.words<=35);assert.equal(m.facts,3)}await page.screenshot({path:resolve(out,viewport.width+"-remote-shot-"+p+".png")})}
     await phase(4);for(const mode of ["local","remote"]){await s.locator('[data-rv-mode="'+mode+'"]').click();const route=s.locator(".rv-route."+mode),pulse=s.locator(".rv-pulse");assert.ok(await route.evaluate(e=>e.getTotalLength())>0);await page.waitForTimeout(180);const pos=()=>pulse.evaluate(e=>[e.getAttribute("cx"),e.getAttribute("cy")]);const before=await pos();await page.waitForTimeout(300);assert.notDeepEqual(before,await pos());await s.locator(".rv-pulse-caption").filter({hasText:"Block 3 data returned to Linux"}).waitFor({timeout:8000});assert.equal(await s.locator('[data-blocks="'+mode+'"] [data-block="3"].hit').count(),1);await page.screenshot({path:resolve(out,viewport.width+"-remote-"+mode+".png")})}
     await phase(2);await page.locator(".fs-toolbar [data-mode]").click();await page.waitForFunction(()=>document.body.dataset.view==="slide"&&document.querySelector('section[data-stage="remote"] .rv-slide').dataset.step==="2");await page.locator(".fs-toolbar [data-mode]").click();await page.waitForFunction(()=>document.body.dataset.view==="scroll"&&document.querySelector('section[data-stage="remote"] .rv-slide').dataset.step==="2");continue;
    }if(["interface","object","shared","bucket","conflict","ownership","object-intro","api","block-intro","file-intro","distributed","k8s","stack","format-mount","file-basics"].includes(model.id)){assert.equal(await s.locator(".focus-world").count(),1);await page.screenshot({path:resolve(out,viewport.width+"-"+model.id+"-focus-entry.png")});continue}if(model.id==="files"){assert.equal(await s.locator(".fn-story").count(),1);assert.equal(await s.locator("[data-fn-block]").count(),12)}assert.equal(await s.locator(".fs-cue").count(),3);assert.equal(await s.locator(".fs-cue span").count(),0);const cueAudit=await s.evaluate(e=>{const c=e.querySelector(".fs-cues"),d=e.querySelector(".fs-diagram"),a=e.querySelector(".fs-actions"),r=c.getBoundingClientRect();return {diagramClear:d.getBoundingClientRect().bottom<=r.top+1,actionsClear:a.getBoundingClientRect().height===0||r.bottom<=a.getBoundingClientRect().top+1,overflow:[...c.querySelectorAll(".fs-cue")].some(x=>x.scrollWidth>x.clientWidth+1)}});assert.ok(cueAudit.diagramClear&&cueAudit.actionsClear&&!cueAudit.overflow,JSON.stringify(cueAudit));if(model.id==="api"&&model.beat==="2")assert.match(await s.textContent(),/Image received/);
   const audit=await s.evaluate(e=>{const svg=e.querySelector("svg.diagram");if(!svg&&e.dataset.stage==="files")return [];const b=svg.viewBox.baseVal;return [...svg.querySelectorAll("text")].filter(t=>{const r=t.getBBox();return r.x<b.x-2||r.y<b.y-2||r.x+r.width>b.x+b.width+2||r.y+r.height>b.y+b.height+2}).map(t=>t.textContent)});assert.deepEqual(audit,[],JSON.stringify(model));
   if(model.id==="shop-start"){assert.deepEqual(await s.locator("[data-product-photo]").evaluateAll(els=>els.map(e=>e.dataset.productPhoto)),["shirt.jpg","shoe.jpg","watch.jpg","bag.jpg","hat.jpg"]);assert.match(await s.textContent(),/100 products/);assert.match(await s.textContent(),/NFS server/);}
   if(model.id==="growth"){assert.equal(await page.locator('section[data-stage="growth"]').count(),1);await s.locator('[data-lesson-action="scale"][data-value="100000000"]').click();assert.match(await s.textContent(),/200 TB/);}
   if(model.id==="server"){
    assert.equal(await page.locator('section[data-stage="nfs"]').count(),0);assert.equal(await page.locator('section[data-stage="server"]').count(),1);assert.match(await s.textContent(),/NFS server/);assert.equal(await s.locator("svg text").filter({hasText:/^NFS client$/}).count(),2);
    const state=phase=>s.locator('[data-server-phase="'+phase+'"]'),owners=()=>s.locator("[data-server-block]").evaluateAll(els=>els.map(e=>Number(e.dataset.owner)));
    await s.locator('[data-lesson-action="serverFlow"][data-value="replay"]').click();await state("request").waitFor({state:"attached"});assert.deepEqual(await owners(),Array(8).fill(-1));
    const sample=()=>s.locator('[data-server-packet^="request-"]').evaluateAll(els=>els.map(e=>{const m=e.getCTM();return [m.e,m.f]}));const p=await sample();await page.waitForTimeout(220);assert.notDeepEqual(p,await sample());await state("allocate").waitFor({state:"attached"});assert.deepEqual(await owners(),Array(8).fill(-1));await state("write").waitFor({state:"attached"});assert.deepEqual(await owners(),Array(8).fill(-1));await state("stored").waitFor({state:"attached"});assert.deepEqual(await owners(),[-1,-1,-1,0,-1,1,-1,-1]);
    const endpoint=await s.evaluate(e=>[3,5].map((n,i)=>{const block=e.querySelector('[data-server-block="'+n+'"] > rect').getBBox(),path=e.querySelector('[data-flow-id="server-write-'+i+'"] > path'),end=path.getPointAtLength(path.getTotalLength());return {gap:block.y-end.y,offset:Math.abs(end.x-block.x-block.width/2)}}));assert.ok(endpoint.every(v=>v.gap===6&&v.offset<.1));
    const stream=()=>s.locator(".connector-payload").evaluateAll(els=>els.map(e=>{const m=e.getCTM();return [m.e,m.f]}));const first=await stream();assert.ok(first.length>0);await page.waitForTimeout(250);assert.notDeepEqual(first,await stream());await page.screenshot({path:resolve(out,viewport.width+"-server-two-files.png")});await s.locator('[data-lesson-action="serverFlow"][data-value="reset"]').click();assert.deepEqual(await owners(),Array(8).fill(-1));
   }
   if(model.id==="rw"){
    assert.equal(await page.locator('section[data-stage="rw"]').count(),1);
    const click=v=>s.locator('[data-lesson-action="block"][data-value="'+v+'"]').click(),phase=v=>s.locator('[data-rw-phase="'+v+'"]'),values=()=>s.locator("[data-block]").evaluateAll(es=>es.map(e=>e.dataset.value)),position=()=>s.locator("[data-rw-packet]").evaluate(e=>{const m=e.getCTM();return [m.e,m.f]});
    assert.deepEqual(await values(),["—","—","—","—"]);
    for(const [index,word] of [[1,"Dog"],[3,"Cat"]]){
     const before=await values();await click("write"+index);await phase("request").waitFor();assert.deepEqual(await values(),before);assert.equal(await phase("request").getAttribute("data-rw-target"),String(index));assert.equal(await s.locator("[data-rw-packet]").textContent(),word);
     const p=await position();await page.waitForTimeout(220);assert.ok((await position())[1]>p[1]);await phase("response").waitFor();before[index]=word;assert.deepEqual(await values(),before);assert.equal(await s.locator("[data-rw-packet]").textContent(),"ACK");await phase("done").waitFor();
    }
    for(const [index,word] of [[1,"Dog"],[3,"Cat"]]){
     await click("read"+index);await phase("request").waitFor();assert.equal(await s.locator("[data-rw-packet]").textContent(),"READ "+index);const p=await position();await page.waitForTimeout(220);assert.ok((await position())[1]>p[1]);
     await phase("response").waitFor();assert.equal(await s.locator("[data-rw-packet]").textContent(),word);const r=await position();await page.waitForTimeout(220);assert.ok((await position())[1]<r[1]);await phase("done").waitFor();assert.match(await s.textContent(),new RegExp("Received: "+word));assert.deepEqual(await values(),["—","Dog","—","Cat"]);
    }
    await page.screenshot({path:resolve(out,viewport.width+"-rw-dog-cat.png")});await click("reset");assert.deepEqual(await values(),["—","—","—","—"]);await click("write1");await phase("request").waitFor();await click("stop");await page.waitForTimeout(1250);assert.deepEqual(await values(),["—","—","—","—"]);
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
