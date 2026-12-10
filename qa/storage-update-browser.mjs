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
  
  const s=page.locator('section[data-stage="update"]');assert.equal(await s.count(),1);
  const index=Number(await s.getAttribute("data-record"));await page.evaluate(i=>StorageFoundationsGo(i),index);await page.waitForFunction(i=>document.body.dataset.current===String(i),index);
  const click=(a,v)=>s.locator('[data-lesson-action="'+a+'"][data-value="'+v+'"]').click(),phase=v=>s.locator('[data-update-phase="'+v+'"]'),values=()=>s.locator("[data-update-unit]").evaluateAll(es=>es.map(e=>e.dataset.value));
  for(const mode of ["block","file","object"]){
   await click("mode",mode);assert.equal(await s.locator("[data-update-mode]").getAttribute("data-update-mode"),mode);
   assert.deepEqual(await values(),["Alex","Milan","Italy"]);assert.equal(await s.locator("[data-transfer-units]").getAttribute("data-transfer-units"),mode==="object"?"3":"1");
   assert.equal(await s.locator("[data-update-payload]").getAttribute("data-update-payload"),{block:"City: Turin",file:"Turin",object:"Name: Alex · City: Turin · Country: Italy"}[mode]);assert.match(await s.locator("svg.diagram").textContent(),{block:/Block device/,file:/Shared filesystem/,object:/Object storage bucket/}[mode]);
   await click("update","change");await phase("sending").waitFor({state:"attached"});assert.deepEqual(await values(),["Alex","Milan","Italy"]);
   const packet=s.locator("[data-update-packet]");assert.equal(await packet.getAttribute("data-payload"),{block:"City: Turin",file:"Turin",object:"Name: Alex · City: Turin · Country: Italy"}[mode]);assert.match(await packet.textContent(),/Turin/);
   const sample=()=>packet.evaluate(e=>{const m=e.getCTM();return [m.e,m.f]});const a=await sample();await page.waitForTimeout(280);assert.notDeepEqual(await sample(),a);
   await phase("done").waitFor({state:"attached",timeout:4000});assert.deepEqual(await values(),["Alex","Turin","Italy"]);assert.equal(await s.locator('[data-changed="true"]').count(),1);assert.equal(await s.locator('[data-updated="true"]').count(),mode==="object"?3:1);
   await page.screenshot({path:resolve(out,viewport.width+"-address-"+mode+".png")});await click("update","reset");assert.deepEqual(await values(),["Alex","Milan","Italy"]);
  }
  await click("mode","object");await click("update","change");await phase("sending").waitFor({state:"attached"});await click("mode","file");await page.waitForTimeout(1500);assert.deepEqual(await values(),["Alex","Milan","Italy"]);assert.equal(await phase("idle").count(),1);

 }
 assert.deepEqual(errors,[]);console.log("UPDATE COMPARISON QA PASS");
}finally{await browser.close();server.close()}
