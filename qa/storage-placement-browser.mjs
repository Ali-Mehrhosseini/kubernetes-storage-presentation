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
  const s=page.locator('section[data-stage="distributed"]'),host=s.locator(".fs-focus-host");assert.equal(await s.count(),1);assert.equal(await s.locator(".fs-focus-marker").count(),4);
  const index=Number(await s.getAttribute("data-record"));await page.evaluate(i=>StorageFoundationsGo(i),index);await page.waitForFunction(i=>document.body.dataset.current===String(i),index);
  await s.locator(".focus-world").evaluate(e=>e.dataset.identity="placement-persistent");
  const go=async phase=>{await page.evaluate(({index,phase})=>StorageFoundationsGo(index,phase),{index,phase});await page.waitForFunction(phase=>document.querySelector('section[data-stage="distributed"] .fs-focus-host').dataset.focusPhase===String(phase),phase)};
  const copies=()=>s.locator("[data-placement-node]").evaluateAll(es=>es.map(e=>e.dataset.copy));
  await go(0);assert.deepEqual(await copies(),["false","false","false"]);
  await go(1);const packet=s.locator('[data-placement-route="upload"] [data-placement-packet]');const initial=await packet.getAttribute("transform");await page.waitForTimeout(300);assert.notEqual(await packet.getAttribute("transform"),initial);assert.deepEqual(await copies(),["false","false","false"]);
  await go(2);const replica=s.locator('[data-placement-route="copy2"] [data-placement-packet]');const first=await replica.getAttribute("transform");await page.waitForTimeout(380);assert.notEqual(await replica.getAttribute("transform"),first);await s.locator('.fs-focus-host[data-placement-copies="3"]').waitFor();assert.deepEqual(await copies(),["true","true","true"]);await page.screenshot({path:resolve(out,viewport.width+"-placement-copies.png")});
  await go(3);assert.equal(await s.locator('[data-placement-node="0"]').getAttribute("data-online"),"false");assert.equal(await s.locator('[data-placement-node="1"]').getAttribute("data-online"),"true");assert.equal(await host.getAttribute("data-placement-readable"),"false");
  await s.locator('.fs-focus-host[data-placement-readable="true"]').waitFor();assert.match(await s.locator("[data-placement-status]").textContent(),/node 2/);await page.screenshot({path:resolve(out,viewport.width+"-placement-read.png")});
  await go(4);assert.equal(await s.locator(".focus-world").getAttribute("data-identity"),"placement-persistent");assert.match(await s.locator(".focus-narrative p").textContent(),/erasure coding/);
  await go(0);assert.deepEqual(await copies(),["false","false","false"]);assert.equal(await s.locator('[data-placement-node="0"]').getAttribute("data-online"),"true");
 }
 assert.deepEqual(errors,[]);console.log("PLACEMENT STORY QA PASS");
}finally{await browser.close();server.close()}
