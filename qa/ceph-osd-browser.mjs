// Run from repo root: npm install --no-save playwright reveal.js@5.2.1
// npx playwright install chromium; node qa/ceph-osd-browser.mjs
import {chromium} from "playwright";
import {createServer} from "node:http";
import {readFile,mkdir} from "node:fs/promises";
import {resolve,extname,sep} from "node:path";
import assert from "node:assert/strict";
const root=resolve("."),out=resolve("visual-qa/ceph-osd");
await mkdir(out,{recursive:true});
assert.equal(JSON.parse(await readFile(resolve(root,"node_modules/reveal.js/package.json"),"utf8")).version,"5.2.1");
const mime={".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"application/javascript; charset=utf-8",".svg":"image/svg+xml"};
const server=createServer(async(req,res)=>{try{const p=resolve(root,"."+decodeURIComponent(new URL(req.url,"http://localhost").pathname));if(!p.startsWith(root+sep)){res.writeHead(403);res.end();return}res.writeHead(200,{"content-type":mime[extname(p)]||"application/octet-stream"});res.end(await readFile(p))}catch{res.end()}});
await new Promise(r=>server.listen(0,"127.0.0.1",r));
let browser;
try{
 browser=await chromium.launch({headless:true,args:["--no-sandbox"]});
 const ctx=await browser.newContext({viewport:{width:1280,height:720}});
 await ctx.route("https://cdn.jsdelivr.net/npm/reveal.js@5.2.1/**",async route=>{const p=resolve(root,"node_modules/reveal.js",new URL(route.request().url()).pathname.split("/reveal.js@5.2.1/")[1]);await route.fulfill({path:p,contentType:mime[extname(p)]||"application/octet-stream"})});
 const base="http://127.0.0.1:"+server.address().port,page=await ctx.newPage(),errors=[];
 page.on("pageerror",e=>errors.push(String(e)));
 const wait=async n=>{await page.waitForFunction(n=>window.Reveal?.isReady()&&Number(Reveal.getCurrentSlide()?.dataset.scene)===n,n);await page.waitForTimeout(1100)};
 const active=()=>page.locator("section.present[data-scene]");
 const stored=()=>active().locator("[data-slot][data-stored]:visible");
 const state=async()=>await stored().evaluateAll(els=>els.map(e=>Number(e.dataset.slot)).sort((a,b)=>a-b));
 const op=async mode=>{await active().locator('[data-operation="'+mode+'"]').click();await page.waitForTimeout(150)};
 const play=()=>active().locator('[data-action="play"]').click();
 const complete=()=>page.waitForFunction(()=>Reveal.getCurrentSlide().querySelector('[data-action="pause"]').disabled);
 for(const mode of ["slide","scroll"]){
  await page.goto(base+"/drafts/ceph-osd-test.html?view="+mode);await wait(0);
  for(let i=0;i<5;i++){
   if(i){await page.locator(".step-pill").nth(i).click();await wait(i)}
   const report=await page.evaluate(()=>{
    const s=Reveal.getCurrentSlide(),stage=s.querySelector(".stage"),b=stage.getBoundingClientRect(),footer=s.querySelector(".caption"),f=footer.getBoundingClientRect(),p=s.querySelector(".page").getBoundingClientRect();
    const inside=(a,z)=>a.left>=z.left-2&&a.top>=z.top-2&&a.right<=z.right+2&&a.bottom<=z.bottom+2;
    const issues=[];
    for(const el of s.querySelectorAll(".worker,.pair,.physical,.process,.editorial"))if(el.getBoundingClientRect().width&&!inside(el.getBoundingClientRect(),b))issues.push("stage overflow: "+el.className);
    if(!inside(f,p)||f.top<b.bottom-2)issues.push("footer overflow or collision");
    for(const el of s.querySelectorAll("img"))if(!el.naturalWidth)issues.push("missing icon: "+el.src);
    return {issues,step:document.querySelector(".step-count").textContent,caption:footer.textContent,accent:getComputedStyle(footer.querySelector("strong")).color};
   });
   assert.deepEqual(report.issues,[],mode+" scene "+i);assert.equal(report.step,(i+1)+"/5");assert.ok(report.caption.trim());assert.equal(report.accent,"rgb(185, 28, 28)");
   await page.screenshot({path:resolve(out,mode+"-"+(i+1)+".png"),animations:"disabled"});
  }
  await page.locator(".step-pill").nth(3).click();await wait(3);
  await op("write");assert.deepEqual(await state(),[]);await play();
  await page.waitForFunction(()=>!Reveal.getCurrentSlide().querySelector(".moving-tile").hidden);
  await active().locator('[data-action="pause"]').click();
  const pos=await active().locator(".moving-tile").evaluate(e=>e.style.transform);
  await page.waitForTimeout(250);assert.equal(await active().locator(".moving-tile").evaluate(e=>e.style.transform),pos);
  await active().locator('[data-action="pause"]').click();await complete();assert.deepEqual(await state(),[0]);
  await active().locator('[data-action="reset"]').click();assert.deepEqual(await state(),[]);
  await op("read");assert.deepEqual(await state(),[0]);await play();await page.waitForTimeout(350);assert.deepEqual(await state(),[0]);await complete();assert.deepEqual(await state(),[0]);assert.equal(await active().locator(".client-data").evaluate(e=>e.hidden),false);
  await op("replicate");assert.deepEqual(await state(),[0]);await play();await page.waitForTimeout(350);assert.deepEqual(await state(),[0]);await complete();assert.deepEqual(await state(),[0,2]);
  await page.screenshot({path:resolve(out,mode+"-replicate-complete.png")});
  await op("write");await play();await op("read");await page.waitForTimeout(3200);assert.deepEqual(await state(),[0]);assert.equal(await active().locator(".client-data").evaluate(e=>e.hidden),true);
  await page.locator(".step-pill").nth(4).click();await wait(4);await active().locator('[data-action="cooperate"]').click();await page.waitForFunction(()=>Reveal.getCurrentSlide().querySelector('[data-slot="4"]').hasAttribute('data-stored'));assert.deepEqual(await state(),[0,2,4]);
  for(let i=3;i>=0;i--){await page.locator(".step-pill").nth(i).click();await wait(i)}
  await page.emulateMedia({reducedMotion:"reduce"});await page.locator(".step-pill").nth(3).click();await wait(3);await op("replicate");await play();assert.deepEqual(await state(),[0,2]);await page.emulateMedia({reducedMotion:"no-preference"});
 }
 await page.goto(base+"/builder.html");await page.locator('[data-topic="ceph-osd-test"]').waitFor();await page.evaluate(()=>{const P=StorageProfiles,titles=StorageLessons["ceph-osd-test"].steps;P.save([...P.load().filter(p=>p.id!=="qa-osd"),{id:"qa-osd",name:"QA only",topics:[{id:"ceph-osd-test",enabled:true,steps:titles.map((title,i)=>({title,enabled:i===0||i===3}))}]}])});
 await page.goto(base+"/present.html?topic=ceph-osd-test&profile=qa-osd");const frame=page.frameLocator("#slide-frame");await frame.locator(".step-pill").nth(1).click();await frame.locator("#ceph-osd-4.present").waitFor();assert.equal(await frame.locator(".step-count").textContent(),"2/2");
 assert.deepEqual(errors,[]);await ctx.close();console.log("CEPH OSD BROWSER QA PASS — inspect screenshots:",out);
}finally{await browser?.close();await new Promise(r=>server.close(r))}
