// Run from repository root: npm install --no-save playwright reveal.js@5.2.1; npx playwright install chromium; node qa/ceph-meet-browser.mjs
import {chromium} from "playwright";
import {createServer} from "node:http";
import {readFile,mkdir} from "node:fs/promises";
import {resolve,extname,sep} from "node:path";
import assert from "node:assert/strict";
const takeaways=["Six independent disks provide 6 TiB of raw storage.","Ceph manages storage across multiple machines as one distributed storage system.","Physical disks remain separate, but applications see a unified storage system.","MySQL uses a 10 GiB volume without knowing where its data is stored.","Unlike Longhorn, Ceph does not use a dedicated engine for each volume. So, who manages the physical disks?"];
const root=resolve("."),out=resolve("visual-qa/ceph-meet");await mkdir(out,{recursive:true});
const mime={".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"application/javascript; charset=utf-8",".svg":"image/svg+xml"};
const server=createServer(async(req,res)=>{try{const p=resolve(root,"."+decodeURIComponent(new URL(req.url,"http://localhost").pathname));if(!p.startsWith(root+sep)){res.writeHead(403);res.end();return}const bytes=await readFile(p);res.writeHead(200,{"content-type":mime[extname(p)]||"application/octet-stream"});res.end(bytes)}catch{res.writeHead(404);res.end()}});
await new Promise(r=>server.listen(0,"127.0.0.1",r));let browser;
try{
 assert.equal(JSON.parse(await readFile(resolve(root,"node_modules/reveal.js/package.json"),"utf8")).version,"5.2.1");
 browser=await chromium.launch({headless:true,args:["--no-sandbox"]});
 const ctx=await browser.newContext({viewport:{width:1280,height:720}});
 await ctx.route("https://cdn.jsdelivr.net/npm/reveal.js@5.2.1/**",async route=>{const p=resolve(root,"node_modules/reveal.js",new URL(route.request().url()).pathname.split("/reveal.js@5.2.1/")[1]);await route.fulfill({path:p,contentType:mime[extname(p)]||"application/octet-stream"})});
 const base="http://127.0.0.1:"+server.address().port,page=await ctx.newPage(),errors=[];page.on("pageerror",e=>errors.push(String(e)));
 const wait=async n=>{await page.waitForFunction(n=>window.Reveal?.isReady()&&Number(Reveal.getCurrentSlide()?.dataset.scene)===n,n);await page.waitForTimeout(1250)};
 for(const mode of ["slide","scroll"]){
  await page.goto(base+"/drafts/ceph-meet-test.html?view="+mode);await wait(0);
  for(let i=0;i<5;i++){
   if(i){await page.locator(".step-pill").nth(i).click();await wait(i)}
   const report=await page.evaluate(()=>{const s=Reveal.getCurrentSlide(),stage=s.querySelector(".stage"),b=stage.getBoundingClientRect(),issues=[];const inside=(r,p)=>r.left>=p.left-2&&r.top>=p.top-2&&r.right<=p.right+2&&r.bottom<=p.bottom+2;
    for(const el of s.querySelectorAll(".worker,.app,.logical,.cluster"))if(!inside(el.getBoundingClientRect(),b))issues.push("stage overflow: "+el.className);
    for(const el of s.querySelectorAll(".worker")){const rect=el.getBoundingClientRect();for(const child of el.querySelectorAll(".server-head,.disk,.software"))if(!inside(child.getBoundingClientRect(),rect))issues.push("worker overflow: "+child.className)}
    for(const el of s.querySelectorAll("img"))if(!el.naturalWidth)issues.push("missing official icon "+el.src);
    const caption=s.querySelector("[data-teaching-takeaway]"),r=caption?.getBoundingClientRect(),pageRect=s.querySelector(".page").getBoundingClientRect();
    if(!caption||!r||!inside(r,pageRect)||r.top<b.bottom-2)issues.push("takeaway outside footer area or overlapping diagram");
    return {issues,takeaway:caption?.textContent.trim(),accent:caption?.querySelector("strong")?getComputedStyle(caption.querySelector("strong")).color:null,disks:s.querySelectorAll(".disk").length,rail:document.querySelector(".step-count").textContent,badge:s.querySelector(".counter").textContent};
   });
   assert.deepEqual(report.issues,[],mode+" scene "+i);assert.equal(report.takeaway,takeaways[i]);assert.equal(report.accent,"rgb(185, 28, 28)");assert.equal(report.disks,6);assert.equal(report.rail,(i+1)+"/5");assert.equal(report.badge,"STEP "+(i+1)+" / 5");
   await page.screenshot({path:resolve(out,mode+"-"+(i+1)+".png"),animations:"disabled"});
  }
  for(let i=3;i>=0;i--){await page.locator(".step-pill").nth(i).click();await wait(i);assert.equal(await page.evaluate(()=>Reveal.getCurrentSlide().querySelector("[data-teaching-takeaway]").textContent.trim()),takeaways[i])}
  await page.locator("#replay").click();await page.waitForTimeout(1200);assert.equal(await page.locator("#meet-ceph-1 [data-teaching-takeaway]").textContent(),takeaways[0]);
 }
 await page.goto(base+"/builder.html");await page.locator('[data-topic="ceph-meet-test"]').waitFor();await page.evaluate(()=>{const P=StorageProfiles;const titles=StorageLessons["ceph-meet-test"].steps;P.save([...P.load().filter(p=>p.id!=="qa-meet-test"),{id:"qa-meet-test",name:"QA only",topics:[{id:"ceph-meet-test",enabled:true,steps:titles.map((title,i)=>({title,enabled:i===0||i===4}))}]}])});
 await page.goto(base+"/present.html?topic=ceph-meet-test&profile=qa-meet-test");const frame=page.frameLocator("#slide-frame");await frame.locator(".step-count").waitFor();await frame.locator(".step-pill").nth(1).click();await frame.locator("#meet-ceph-5.present").waitFor();assert.equal(await frame.locator(".step-count").textContent(),"2/2");assert.equal(await frame.locator("#meet-ceph-5 [data-teaching-takeaway]").textContent(),takeaways[4]);
 assert.deepEqual(errors,[]);await ctx.close();console.log("MEET CEPH BROWSER QA PASS — inspect screenshots:",out);
}finally{await browser?.close();await new Promise(r=>server.close(r))}
