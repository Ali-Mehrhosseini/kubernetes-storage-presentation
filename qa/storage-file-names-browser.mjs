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
 const expected=p=>Array.from({length:12},(_,i)=>p>=3&&[0,1].includes(i)?0:p>=4&&[3,4,7].includes(i)?1:p>=5&&[8,9,10,11].includes(i)?2:-1);
 for(const viewport of [{width:1280,height:720},{width:1920,height:1080}])for(const view of ["scroll","slide"]){
  await page.setViewportSize(viewport);await page.goto(origin+"/slides/storage/types-scroll.html?view="+view);await page.waitForFunction(()=>document.body.dataset.ready==="true");
  const s=page.locator('section[data-stage="files"]'),story=s.locator(".fn-story");assert.equal(await s.count(),1);assert.equal(await story.locator(".fragment").count(),5);
  const index=Number(await s.getAttribute("data-record"));
  const go=async p=>{await page.evaluate(({index,p})=>StorageFoundationsGo(index,p),{index,p});await page.waitForFunction(({index,p})=>document.body.dataset.current===String(index)&&document.querySelector('section[data-stage="files"] .fn-story').dataset.fnPhase===String(p),{index,p})};
  const check=async p=>{await page.waitForTimeout(500);assert.deepEqual(await story.locator("[data-fn-block]").evaluateAll(es=>es.map(e=>Number(e.dataset.fnOwner))),expected(p));assert.equal(await story.locator(".fn-bridge").evaluate(e=>e.classList.contains("visible")),p>=1);assert.equal(await story.locator(".fn-documents").evaluate(e=>e.classList.contains("visible")),p>=2);
   const audit=await story.evaluate(el=>{const bounds=el.getBoundingClientRect(),r=e=>e.getBoundingClientRect(),nodes=[...el.querySelectorAll(".fn-device,.fn-block,.fn-file,.fn-map,.fn-device-caption,.fn-device p")].filter(e=>getComputedStyle(e).visibility!=="hidden");return {inside:nodes.every(e=>r(e).top>=bounds.top-1&&r(e).bottom<=bounds.bottom+1&&r(e).left>=bounds.left-1&&r(e).right<=bounds.right+1),text:nodes.every(e=>e.scrollWidth<=e.clientWidth+2&&e.scrollHeight<=e.clientHeight+2),paths:[...el.querySelectorAll(".fn-trace")].every(e=>e.getTotalLength()>0)}});assert.ok(audit.inside&&audit.text&&audit.paths,JSON.stringify(audit));
   assert.deepEqual(await story.locator("[data-fn-block] strong").allTextContents(),expected(p).map((owner,i)=>owner<0?"0x"+["4F 2A","91 0C","A8 7B","FF D8","C1 3E","00 9F","E4 70","7A 28","53 51","2B 1C","A0 E2","6D 04"][i]+"…":["PDF","JPG","DB"][owner]));assert.deepEqual(await story.locator("[data-fn-file]").evaluateAll(es=>es.map(e=>e.dataset.dim)),[0,1,2].map(i=>String(p>=3&&p<5&&p!==i+3)));assert.deepEqual(await s.locator(".fs-cue").allTextContents(),["Files and directories","Filesystem","ext4 / XFS / APFS / NTFS"])};
  for(let p=0;p<=5;p++){await go(p);await check(p);await page.screenshot({path:resolve(out,viewport.width+"-files-"+view+"-"+p+".png")})}
  // Real keyboard reversal and native fragment visibility, not only manual state mutation.
  for(let p=4;p>=0;p--){await page.keyboard.press("ArrowLeft");await page.waitForFunction(p=>document.querySelector('section[data-stage="files"] .fn-story').dataset.fnPhase===String(p),p);await check(p)}
  await go(5);await page.locator("[data-settings]").click();await page.locator("[data-reset]").click();await page.waitForFunction(()=>document.querySelector('section[data-stage="files"] .fn-story').dataset.fnPhase==="0");await check(0);
 }
 assert.deepEqual(errors,[]);console.log("FILE NAME FRAGMENTS QA PASS");
}finally{await browser.close();server.close()}
