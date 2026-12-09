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
 for(const theme of ["light","dark"]){
  await page.goto(origin+"/slides/storage/types.html?embed=1");
  await page.evaluate(t=>{localStorage.setItem("longhorn-presentation-theme",t);document.documentElement.dataset.theme=t},theme);
  await page.locator(".stage").waitFor();
  await page.waitForFunction(()=>!document.body.classList.contains("fallback"));
  for(let i=1;i<=13;i++){
   await expectText(page.locator(".counter"),"Step "+i+" of 13");
   assert.equal(await page.locator(".presentation-footer").isVisible(),true);
   assert.equal(await page.locator(".presentation-settings").isVisible(),false);
   const audit=await page.evaluate(async()=>{
    await document.fonts.ready;const svg=document.querySelector(".labdiagram svg.diagram");window.StorageArchitecture.layoutLabels(svg);
    const bad=[...svg.querySelectorAll("[data-label-block]")].filter(g=>g.dataset.layoutReady!=="true").map(g=>g.textContent);
    const empty=[...svg.querySelectorAll(".lucide-icon")].filter(g=>!g.querySelector("path,rect,circle,ellipse,line,polyline,polygon")).length;
    const footer=document.querySelector(".presentation-footer"),r=footer.getBoundingClientRect(),v=document.querySelector(".stage").getBoundingClientRect();
    const next=footer.querySelector(".nav .next"),b=next.getBoundingClientRect(),hit=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2);
    return {bad,empty,footerInside:r.bottom<=v.bottom+1&&r.top>=v.top-1,buttonHit:!!hit&&next.contains(hit),motion:svg.querySelectorAll("animateMotion").length};
   });
   assert.deepEqual(audit.bad,[],"label geometry "+theme+" "+i);
   assert.equal(audit.empty,0,"empty icons "+theme+" "+i);
   assert.equal(audit.footerInside,true,"footer clipped");
   assert.equal(audit.buttonHit,true,"next step blocked");
   if([2,4,6,9].includes(i))assert.ok(audit.motion>0,"Expected real operational motion");
   if([2,4,6,9].includes(i)){const sample=()=>page.evaluate(()=>{const s=document.querySelector(".labdiagram svg.diagram");return {time:s.getCurrentTime(),positions:[...s.querySelectorAll(".connector-payload")].map(e=>{const m=e.getCTM();return [m.e,m.f]})}});const a=await sample();await page.waitForTimeout(260);const b=await sample();assert.ok(b.time>a.time&&JSON.stringify(a.positions)!==JSON.stringify(b.positions),"Actual packet motion stage "+i);}
   if(i===2){
    await page.getByRole("button",{name:"Reset",exact:true}).click();
    assert.equal(await page.locator('[data-block="3"][data-updated="true"]').count(),0);
    await page.getByRole("button",{name:"Write block 3",exact:true}).click();
    assert.equal(await page.locator('[data-block="3"][data-updated="true"]').count(),1);
   }
   if(i===4){
    await page.getByRole("button",{name:"Application 3",exact:true}).click();
    assert.ok(await page.locator('[data-flow-id="nfs2"] animateMotion').count()>0);
    assert.equal(await page.locator('[data-flow-id="nfs0"] animateMotion').count(),0);
   }
   if(i===6){
    await page.getByRole("button",{name:"GET photo.jpg",exact:true}).click();
    assert.ok(await page.locator('[data-flow-id="get"] animateMotion').count()>0);
    assert.equal(await page.locator('[data-flow-id="put"] animateMotion').count(),0);
   }
   if(i===8){
    for(const mode of ["Block","File","Object"]){
     await page.getByRole("button",{name:mode,exact:true}).click();
     await page.getByRole("button",{name:"Update data",exact:true}).click();
     assert.equal(await page.locator('[data-updated="true"]').count(),mode==="Object"?8:1);assert.equal(await page.locator('[data-block="3"][data-value="D′"]').count(),1);await page.screenshot({path:resolve(out,theme+"-comparison-"+mode+".png")});
    }
   }
   await page.screenshot({path:resolve(out,theme+"-stage-"+i+".png")});
   if(i<13)await page.getByRole("button",{name:"Next step",exact:true}).click();
  }
 }
 await page.goto(origin+"/slides/storage/types.html");
 await page.getByRole("link",{name:"Presentation Builder",exact:true}).waitFor();
 await page.locator(".chapter-sidebar").waitFor({state:"visible"});
 assert.deepEqual(errors,[],"Browser JavaScript errors");
 console.log("STORAGE_TYPES_BROWSER_QA PASS");
}finally{await browser.close();server.close()}
