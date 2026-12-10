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
 await page.setViewportSize(viewport);
 await page.goto(origin+"/slides/storage/types.html?embed=1");
 await page.waitForFunction(()=>!document.body.classList.contains("fallback"));
 const ids=await page.evaluate(()=>StorageLessons["storage-types"].sceneIds);
 assert.deepEqual(ids,["overview","basics","block-intro","ssd","rw","format-mount","files","allocation","stack","remote","block-apps","file-basics","file-intro","local","conflict","server","shared","ownership","k8s","file-apps","shop-start","growth","object-intro","object","bucket","interface","api","distributed","object-apps","update","compare","shop","tech","quiz","rule"]);
 const click=async(action,value)=>page.locator('[data-lesson-action="'+action+'"][data-value="'+value+'"]').click();
 for(let i=0;i<ids.length;i++){
  await expectText(page.locator(".counter"),"Step "+(i+1)+" of "+ids.length);
  const scene=ids[i],s=page.locator(".labdiagram svg.diagram");
  if(scene==="files"){
   const camera=page.getByRole("group",{name:"Interactive filesystem camera"});
   const shots=camera.getByRole("group",{name:"Camera states"}).getByRole("button");
   await camera.waitFor({state:"visible"});
   assert.equal(await shots.count(),7);
   for(let shot=0;shot<7;shot++){
    assert.equal(await shots.nth(shot).getAttribute("aria-current"),"step");
    await page.screenshot({path:resolve(out,viewport.width+"-files-camera-"+shot+".png")});
    await page.getByRole("button",{name:"Next step",exact:true}).click();
   }
   continue;
  }
  await s.waitFor({state:"visible"});
  await s.evaluate(async svg=>{await document.fonts.ready;StorageArchitecture.layoutLabels(svg)});
  if(scene==="server"){await click("serverFlow","replay");assert.deepEqual(await s.locator("[data-server-block]").evaluateAll(els=>els.map(e=>Number(e.dataset.owner))),[-1,-1,-1,0,-1,1,-1,-1]);await click("serverFlow","reset");assert.equal(await s.locator('[data-server-block][data-owner="-1"]').count(),8)}
  if(scene==="rw"){await click("block","write1");await click("block","write3");await click("block","read1");assert.match(await s.textContent(),/Received: Dog/);await click("block","read3");assert.match(await s.textContent(),/Received: Cat/);await click("block","reset");assert.equal(await s.locator('[data-block][data-value="—"]').count(),4)}
  if(scene==="allocation"){await click("fileSelect",2);assert.match(await s.textContent(),/11, 12, 14, 15/)}
  if(scene==="conflict"){await click("conflict","advance");await click("conflict","advance");assert.match(await s.textContent(),/corrupted metadata/)}
  if(scene==="shared"){await click("access","write0");await click("access","read1");assert.match(await s.textContent(),/Last read: Turin/)}
  if(scene==="growth"){await click("scale",100000000);assert.match(await s.textContent(),/200 TB/)}
  if(scene==="api"){await click("objOp","get");assert.match(await s.textContent(),/Object not found/);await click("objOp","put");assert.equal(await s.locator('[data-object="2"]').getAttribute("data-present"),"true");await click("objOp","get");assert.match(await s.textContent(),/Image received/);await click("objOp","delete");assert.equal(await s.locator('[data-object="2"]').getAttribute("data-present"),"false")}
  if(scene==="update"){for(const mode of ["block","file","object"]){await click("mode",mode);await click("update","change");assert.equal(await s.locator('[data-updated="true"]').count(),mode==="object"?3:1);assert.equal(await s.locator('[data-value="Turin"]').count(),1);await page.screenshot({path:resolve(out,viewport.width+"-update-"+mode+".png")})}}
  if(scene==="stack"){const sample=()=>s.evaluate(svg=>({time:svg.getCurrentTime(),positions:[...svg.querySelectorAll(".connector-payload")].map(e=>{const m=e.getCTM();return [m.e,m.f]})}));const a=await sample();await page.waitForTimeout(250);const b=await sample();assert.ok(b.time>a.time&&JSON.stringify(a.positions)!==JSON.stringify(b.positions),"Packet movement")}
  if(scene==="quiz"){for(let j=0;j<3;j++){await click("answer",1);assert.match(await s.textContent(),/Correct!/);await click("quiz","next")}}
  const audit=await s.evaluate(svg=>{const bounds=svg.viewBox.baseVal;return [...svg.querySelectorAll("text")].filter(t=>{const b=t.getBBox();return b.x<bounds.x-2||b.y<bounds.y-2||b.x+b.width>bounds.x+bounds.width+2||b.y+b.height>bounds.y+bounds.height+2}).map(t=>t.textContent)});
  assert.deepEqual(audit,[],"Text outside viewBox on "+scene);
  assert.ok(await page.locator(".presentation-footer").isVisible());
  await page.screenshot({path:resolve(out,viewport.width+"-"+scene+".png")});
  if(i<ids.length-1)await page.getByRole("button",{name:"Next step",exact:true}).click();
 }
 }
 await page.goto(origin+"/builder.html");await page.locator("#editor").waitFor({state:"visible"});assert.match(await page.locator('[data-topic="storage-types"]').textContent(),/A disk exposes numbered logical blocks/);
 assert.deepEqual(errors,[]);console.log("STORAGE FOUNDATIONS QA PASS");
}finally{await browser.close();server.close()}
