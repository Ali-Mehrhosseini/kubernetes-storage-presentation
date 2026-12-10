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
  const s=page.locator('section[data-stage="file-basics"]'),host=s.locator(".fs-focus-host");assert.equal(await s.count(),1);assert.equal(await s.locator(".fs-focus-marker").count(),8);
  const index=Number(await s.getAttribute("data-record"));assert.equal(await page.locator('section[data-stage="file-intro"]').getAttribute("data-record"),String(index+1));
  await page.evaluate(i=>StorageFoundationsGo(i),index);await page.waitForFunction(i=>document.body.dataset.current===String(i),index);
  const go=async phase=>{await page.evaluate(({index,phase})=>StorageFoundationsGo(index,phase),{index,phase});await page.waitForFunction(p=>document.querySelector('section[data-stage="file-basics"] .fs-focus-host').dataset.focusPhase===String(p),phase)};
  await go(0);assert.equal(await host.getAttribute("data-fb-path-step"),"0");assert.equal(await s.locator('[data-fb-view="details"]').getAttribute("opacity"),"0");await s.locator('.fs-focus-host[data-fb-saved="true"]').waitFor({timeout:5000});await page.screenshot({path:resolve(out,viewport.width+"-file-basics-save.png")});await go(1);await s.locator('.fs-focus-host[data-fb-path-step="3"]').waitFor({timeout:5000});assert.equal(await s.locator("[data-fb-path]").textContent(),"/Documents/Work/Report.pdf");
  await page.screenshot({path:resolve(out,viewport.width+"-file-basics-open.png")});for(let i=2;i<=8;i++){await go(i);if(i===2){assert.equal(await s.locator('[data-fb-view="details"]').getAttribute("opacity"),"1");assert.equal(await s.locator('[data-fb-view="open"]').getAttribute("opacity"),"0")}await page.waitForTimeout(100);assert.ok((await s.locator(".focus-narrative h3").textContent()).length>0);await page.screenshot({path:resolve(out,viewport.width+"-file-basics-"+i+".png")})}
  await go(0);assert.equal(await host.getAttribute("data-fb-path-step"),"0");
 }
 assert.deepEqual(errors,[]);console.log("FILE BASICS STORY QA PASS");
}finally{await browser.close();server.close()}
