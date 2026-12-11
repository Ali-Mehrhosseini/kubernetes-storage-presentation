/* Real browser regression for the pinned Ceph deck. Run from repository root with Playwright installed. */
import {chromium} from "playwright";
import {createServer} from "node:http";
import {readFile,mkdir} from "node:fs/promises";
import {resolve,extname,sep} from "node:path";
import assert from "node:assert/strict";
const root=resolve("."),out=resolve("visual-qa/ceph-pixel");
await mkdir(out,{recursive:true});
const mime={".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"application/javascript; charset=utf-8",".svg":"image/svg+xml",".png":"image/png"};
const server=createServer(async(req,res)=>{try{
 const p=resolve(root,"."+decodeURIComponent(new URL(req.url,"http://localhost").pathname));if(!p.startsWith(root+sep)){res.writeHead(403);res.end();return}
 const bytes=await readFile(p);res.writeHead(200,{"content-type":mime[extname(p)]||"application/octet-stream"});res.end(bytes)
}catch{res.writeHead(404);res.end()}});
await new Promise(r=>server.listen(0,"127.0.0.1",r));
const origin="http://127.0.0.1:"+server.address().port,base=origin+"/drafts/ceph-beginner-deck.html?view=scroll#/";
const browser=await chromium.launch({headless:true,args:["--no-sandbox"]});
const ctx=await browser.newContext({viewport:{width:1280,height:720},reducedMotion:"no-preference"});
const page=await ctx.newPage(),errors=[];page.on("pageerror",e=>errors.push(String(e)));
async function open(hash){await page.goto(base+hash,{waitUntil:"domcontentloaded"});await page.waitForFunction(()=>window.CephDeckBoot?.state==="ready"&&window.Reveal?.isReady(),null,{timeout:15000});await page.evaluate(()=>document.fonts.ready)}
async function step(n){assert.equal(await page.evaluate(n=>window.setSlideStep(Reveal.getCurrentSlide(),n),n),true)}
async function visiblePacket(){return page.evaluate(()=>[...Reveal.getCurrentSlide().querySelectorAll(".px-packet:not([hidden])")].filter(e=>e.getBoundingClientRect().width>0).map(e=>({label:e.textContent,transform:e.style.transform})))}
try{
 await open("ceph-client-step-3");
 assert.equal(await page.evaluate(()=>Reveal.getCurrentSlide().id),"slide-ceph-architecture");
 assert.equal(await page.evaluate(()=>Reveal.getCurrentSlide().dataset.step),"3");
 assert.equal(await page.locator("mpath,animateMotion,.fragment,[data-auto-animate]").count(),0);
 await step(3);
 await page.waitForFunction(()=>document.querySelectorAll('#ceph-client-step-3 .px-timeline-item[data-revealed="true"]').length===4);
 await page.screenshot({path:out+"/03-cumulative-write.png"});
 assert.equal(await page.locator('#ceph-client-step-3 .px-timeline-item[data-revealed="true"]').count(),4);
 await step(4);
 assert.equal(await page.locator("[data-rbd-offset]").textContent(),"6 MiB");
 await page.waitForTimeout(1400);
 assert.equal(await page.locator("[data-rbd-offset]").textContent(),"6 MiB","Manual offset must not auto-glide");
 await page.locator("#rbd-offset-slider").evaluate(e=>{e.value="8";e.dispatchEvent(new Event("input",{bubbles:true}))});
 assert.equal(await page.locator("[data-rbd-index]").textContent(),"2");
 assert.equal(await page.locator("[data-rbd-internal]").textContent(),"0 MiB");
 await page.locator('[data-rbd-preset="9.5"]').click();
 assert.equal(await page.locator("[data-rbd-internal]").textContent(),"1.5 MiB");
 await page.screenshot({path:out+"/04-mapping-explorer.png"});
 await step(6);
 await page.waitForFunction(()=>document.querySelector("[data-px-cache-label]")?.textContent.includes("Cached in kernel"));
 assert.equal(await page.locator("[data-px-result]").textContent(),"Target: osd.0 ✓");
 assert.equal(await page.locator("[data-lookup-osd]").count(),4);
 assert.equal(await page.locator('[data-lookup-osd="0"]').getAttribute("data-on"),"true");
 assert.equal(await page.locator('[data-lookup-osd][data-dim="true"]').count(),3);
 assert.equal(await page.locator('[data-lookup-beat="3"]').getAttribute("data-active"),"true");
 assert.equal(await page.locator(".px-lookup-stage .px-card:not(:has(.px-icon))").count(),0);
 await page.screenshot({path:out+"/06-cached-map.png"});
 await step(7);
 await page.waitForFunction(()=>document.querySelector('#ceph-client-step-6 [data-px-stored]')?.dataset.on==="true");
 const p=await visiblePacket();assert.ok(p.every(e=>e.transform.includes("translate3d(")&&!e.transform.includes("translate3d(0px,0px")));
 await page.screenshot({path:out+"/07-direct-write.png"});
 for(const n of [1,2,3,5,6,7,8,9]){
  await step(n);
  const clipped=await page.evaluate(()=>{const panel=window.cephActiveScene(),stage=panel.querySelector(".px-stage");if(!stage)return [];const b=stage.getBoundingClientRect();return [...stage.querySelectorAll(".px-card")].filter(e=>{const r=e.getBoundingClientRect();return r.left<b.left-1||r.right>b.right+1||r.top<b.top-1||r.bottom>b.bottom+1||e.scrollHeight>e.clientHeight+2}).map(e=>e.textContent)});
  assert.deepEqual(clipped,[],"Clipped cards in client step "+n);
 }
 await open("slide-acting-set-246");assert.equal(await page.evaluate(()=>Reveal.getCurrentSlide().id),"slide-acting-set-246");
 for(let n=2;n<=5;n++){
  await step(n);
  if(n<5)await page.waitForFunction(n=>document.querySelector("[data-acting-copies]")?.textContent.includes(String(n-1)+" / 3"),n);
  else await page.waitForFunction(()=>document.querySelector("[data-acting-ack]")?.textContent.includes("Confirmed"));
  await page.screenshot({path:out+"/acting-step-"+n+".png"});
 }
 if(process.env.CEPH_LONG_TEST==="1"){await page.waitForTimeout(41000);assert.ok((await visiblePacket()).length,"Acting-set packets stopped after 40 seconds")}
 assert.deepEqual(errors,[],"Browser errors");
 console.log("CEPH PIXEL BROWSER QA PASS",out);
}finally{await browser.close();await new Promise(r=>server.close(r))}
