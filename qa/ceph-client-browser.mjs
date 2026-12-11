// From repo root: npm install --no-save playwright reveal.js@5.2.1
// npx playwright install chromium; node qa/ceph-client-browser.mjs
import {chromium} from "playwright";
import {createServer} from "node:http";
import {readFile,mkdir} from "node:fs/promises";
import {resolve,extname,sep} from "node:path";
import assert from "node:assert/strict";
const root=resolve("."),out=resolve("visual-qa/ceph-client");
await mkdir(out,{recursive:true});
assert.equal(JSON.parse(await readFile(resolve(root,"node_modules/reveal.js/package.json"),"utf8")).version,"5.2.1");
const mime={".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"application/javascript; charset=utf-8",".svg":"image/svg+xml"};
const server=createServer(async(req,res)=>{try{
 const p=resolve(root,"."+decodeURIComponent(new URL(req.url,"http://localhost").pathname));
 if(!p.startsWith(root+sep)){res.writeHead(403);res.end();return}
 const b=await readFile(p);res.writeHead(200,{"content-type":mime[extname(p)]||"application/octet-stream"});res.end(b);
}catch{res.writeHead(404);res.end()}});
await new Promise(r=>server.listen(0,"127.0.0.1",r));
let browser;
try{
 browser=await chromium.launch({headless:true,args:["--no-sandbox"]});
 for(const viewport of [{width:1280,height:720},{width:1728,height:900}]){
 const ctx=await browser.newContext({viewport});
 await ctx.route("https://cdn.jsdelivr.net/npm/reveal.js@5.2.1/**",async route=>{
 const p=resolve(root,"node_modules/reveal.js",new URL(route.request().url()).pathname.split("/reveal.js@5.2.1/")[1]);await route.fulfill({path:p,contentType:mime[extname(p)]||"application/octet-stream"})});
 const page=await ctx.newPage(),errors=[];page.on("pageerror",e=>errors.push(String(e)));
 const base="http://127.0.0.1:"+server.address().port;
 const wait=async n=>{await page.waitForFunction(n=>window.Reveal?.isReady()&&Number(Reveal.getCurrentSlide()?.dataset.clientScene)===n,n);await page.waitForTimeout(1000)};
 const step=async n=>{await page.locator(".step-pill").nth(n).click();await wait(n)};
 const active=()=>page.locator("section.present.ceph-client-scene");
 for(const mode of ["slide","scroll"]){
 await page.goto(base+"/drafts/ceph-beginner-deck.html?view="+mode+"#/ceph-client");await wait(0);
 for(let i=0;i<8;i++){
 if(i)await step(i);
 const report=await page.evaluate(()=>{
 const s=Reveal.getCurrentSlide(),stage=s.querySelector(".cc-stage").getBoundingClientRect(),p=s.querySelector(".cc-page").getBoundingClientRect(),footer=s.querySelector(".cc-caption"),f=(footer||s.querySelector(".cc-side-takeaway")).getBoundingClientRect();
 const inside=(a,b)=>a.left>=b.left-2&&a.top>=b.top-2&&a.right<=b.right+2&&a.bottom<=b.bottom+2;
 const overlaps=(a,b)=>a.left<b.right-1&&a.right>b.left+1&&a.top<b.bottom-1&&a.bottom>b.top+1;
 const cards=[...s.querySelectorAll(".cc-node")],issues=[];
 for(const a of cards){if(!inside(a.getBoundingClientRect(),stage))issues.push("overflow "+a.dataset.id)}
 for(let j=0;j<cards.length;j++)for(let k=j+1;k<cards.length;k++)if(overlaps(cards[j].getBoundingClientRect(),cards[k].getBoundingClientRect()))issues.push("overlap "+cards[j].dataset.id+" "+cards[k].dataset.id);
 if(!inside(f,p)||(footer&&f.top<stage.bottom-2))issues.push("takeaway collision");
 const rail=document.querySelector(".slide-step-rail").getBoundingClientRect();if(rail.left<0||rail.right>innerWidth+1)issues.push("rail clipped");
 return {issues,step:document.querySelector(".step-count").textContent,disks:s.querySelectorAll(".cc-disk").length,client:!!s.querySelector('[data-cc-part="rbd"]'),caption:(s.querySelector(".cc-caption")||s.querySelector(".cc-side-takeaway")).textContent};
 });
 assert.deepEqual(report.issues,[],mode+" step "+i);assert.equal(report.step,(i+1)+"/8");assert.ok(report.caption.trim());
 if([0,4,5,6,7].includes(i))assert.equal(report.disks,6);if(i===0)assert.equal(report.client,false);
 if(i===1)await page.waitForTimeout(1500);
 if(i===2)await page.waitForFunction(()=>Reveal.getCurrentSlide().querySelector('[data-cc-op-title]').textContent==="Offset 6 MiB");
 if(i===3){assert.equal(await active().locator("[data-cc-offset]").count(),0);assert.equal(await active().locator(".cc-single-ruler").count(),1);await page.waitForFunction(()=>Reveal.getCurrentSlide().querySelector(".cc-stage").dataset.mapped==="true");assert.equal(await active().locator("[data-cc-out]").textContent(),"Object 1");assert.equal(await active().locator("[data-cc-out-offset]").textContent(),"Object offset 2 MiB")}
 if(i===4)await page.waitForFunction(()=>Reveal.getCurrentSlide().querySelector("[data-cc-map]").textContent.includes("Selected primary"));
 if(i===5)await page.waitForFunction(()=>Reveal.getCurrentSlide().querySelector("[data-cc-stored]").dataset.ccStored==="true");
 if(i===6){await page.waitForFunction(()=>Reveal.getCurrentSlide().querySelector('[data-cc-route="return"]').dataset.done==="true");assert.equal(await active().locator("[data-cc-stored]").getAttribute("data-cc-stored"),"true")}
 await page.screenshot({path:resolve(out,viewport.width+"-"+mode+"-"+(i+1)+".png")});
 }
 await step(3);assert.equal(await active().locator("[data-cc-out]").textContent(),"Object 1");
 assert.equal(await page.locator('.ceph-client-scene[data-client-scene="7"] .cc-route[data-running="true"]').count(),0);
 }
 await page.goto(base+"/builder.html");await page.locator('[data-topic="ceph-client-test"]').waitFor();await page.goto(base+"/drafts/ceph-client-test.html?view=slide");await wait(0);
 assert.equal(await page.locator(".step-pill").count(),8);assert.deepEqual(errors,[]);await ctx.close();
 }
 console.log("CEPH CLIENT BROWSER QA PASS — inspect screenshots:",out);
}finally{await browser?.close();await new Promise(r=>server.close(r))}
