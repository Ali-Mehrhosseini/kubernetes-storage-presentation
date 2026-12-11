// Run from repository root:
// npm install --no-save playwright reveal.js@5.2.1 reveal-legacy@npm:reveal.js@5.1.0
// npx playwright install chromium
// node qa/ceph-overview-browser.mjs
import {chromium} from "playwright";
import {createServer} from "node:http";
import {readFile,mkdir} from "node:fs/promises";
import {resolve,extname,sep} from "node:path";
import assert from "node:assert/strict";
const root=resolve("."),out=resolve("visual-qa/ceph-overview");
await mkdir(out,{recursive:true});
const mime={".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"application/javascript; charset=utf-8",".svg":"image/svg+xml",".png":"image/png"};
const server=createServer(async(req,res)=>{try{
 const p=resolve(root,"."+decodeURIComponent(new URL(req.url,"http://localhost").pathname));
 if(!p.startsWith(root+sep)){res.writeHead(403);res.end();return}
 const b=await readFile(p);res.writeHead(200,{"content-type":mime[extname(p)]||"application/octet-stream"});res.end(b);
}catch{res.writeHead(404);res.end()}});
await new Promise(r=>server.listen(0,"127.0.0.1",r));
const base="http://127.0.0.1:"+server.address().port;
const names=["The complete architecture","Who stores the data?","Who knows the cluster state?","Who monitors and manages the system?","Who connects the application?","The architecture working together","Begin exploring the OSD"];
const sequence=["ceph-overview","ceph-meet-test","ceph-osd-test","ceph-mon-existing","ceph-mgr-existing","ceph-client-test","ceph-rados-existing","ceph-interfaces-existing","ceph-objects-existing","ceph-pools-existing","ceph-pg-existing","ceph-hashing-existing","ceph-crush-existing","ceph-domains-existing","ceph-write-existing","ceph-expansion-existing"];
let browser;
try{
 browser=await chromium.launch({headless:true,args:["--no-sandbox"]});
 for(const viewport of [{width:1280,height:720},{width:1728,height:900}]){
 const ctx=await browser.newContext({viewport});
 await ctx.route("https://cdn.jsdelivr.net/npm/reveal.js@*/**",async route=>{
 const match=new URL(route.request().url()).pathname.match(/\/reveal\.js@([^/]+)\/(.+)/);
 if(!match)return route.continue();
 const pkg=match[1]==="5.1.0"?"reveal-legacy":"reveal.js";
 const p=resolve(root,"node_modules",pkg,match[2]);await route.fulfill({path:p,contentType:mime[extname(p)]||"application/octet-stream"});
 });
 const page=await ctx.newPage(),errors=[];page.on("pageerror",e=>errors.push(String(e)));
 const wait=async n=>{await page.waitForFunction(n=>window.Reveal?.isReady()&&Number(Reveal.getCurrentSlide()?.dataset.overviewScene)===n,n);await page.waitForTimeout(1000)};
 const step=async n=>{await page.locator(".step-pill").nth(n).click();await wait(n)};
 const state=()=>page.evaluate(()=>{const s=Reveal.getCurrentSlide().querySelector(".ov-world");return {saved:[...s.querySelectorAll('[data-ov-store][data-saved=true]')].map(e=>Number(e.dataset.ovStore)),zoom:s.dataset.zoom,highlight:s.dataset.highlight,running:s.querySelectorAll('[data-running=true]').length}});
 const settled=async n=>page.waitForFunction(n=>{const s=Reveal.getCurrentSlide()?.querySelector(".ov-world");if(!s)return false;const done=k=>s.querySelector('[data-ov-route="'+k+'"]')?.dataset.done==="true";
 if(n===0)return s.dataset.highlight==="";
 if(n===1)return done("local4")&&s.dataset.zoom==="";
 if(n===2)return done("map")&&s.dataset.zoom==="";
 if(n===3)return done("metric2")&&s.dataset.highlight==="";
 if(n===4)return done("direct")&&s.dataset.highlight==="";
 if(n===5)return done("metric0")&&s.dataset.zoom==="";
 return s.dataset.zoom==="next";
 },n,{timeout:35000});
 for(const mode of ["slide","scroll"]){
 await page.goto(base+"/drafts/ceph-overview.html?view="+mode);await wait(0);
 for(let i=0;i<7;i++){
 if(i)await step(i);
 await settled(i);await page.waitForTimeout(850);
 const report=await page.evaluate(()=>{
 const s=Reveal.getCurrentSlide(),stage=s.querySelector(".ov-stage").getBoundingClientRect(),p=s.querySelector(".ov-page").getBoundingClientRect(),f=s.querySelector(".ov-caption").getBoundingClientRect(),world=s.querySelector(".ov-world");
 const inside=(a,b)=>a.left>=b.left-2&&a.top>=b.top-2&&a.right<=b.right+2&&a.bottom<=b.bottom+2;
 const overlap=(a,b)=>a.left<b.right-1&&a.right>b.left+1&&a.top<b.bottom-1&&a.bottom>b.top+1;
 const nodes=[...s.querySelectorAll(".ov-node")],issues=[];
 // Step 7 deliberately crops inactive workers during its OSD camera push.
 if(world.dataset.zoom!=="next")for(const a of nodes)if(!inside(a.getBoundingClientRect(),stage))issues.push("node outside stage "+a.dataset.id);
 for(let j=0;j<nodes.length;j++)for(let k=j+1;k<nodes.length;k++)if(overlap(nodes[j].getBoundingClientRect(),nodes[k].getBoundingClientRect()))issues.push("node overlap "+nodes[j].dataset.id+" "+nodes[k].dataset.id);
 if(!inside(f,p)||f.top<stage.bottom-2)issues.push("caption overflow");
 for(const img of s.querySelectorAll("img"))if(!img.naturalWidth)issues.push("missing icon "+img.src);
 return {issues,step:document.querySelector(".step-count").textContent,workers:s.querySelectorAll(".ov-worker").length,osds:s.querySelectorAll(".ov-osd").length,disks:s.querySelectorAll(".ov-disk").length,mons:s.querySelectorAll(".ov-mon").length,mgrs:s.querySelectorAll(".ov-mgr").length,caption:s.querySelector(".ov-caption").textContent,title:s.dataset.stepTitle};
 });
 assert.deepEqual(report.issues,[],mode+" step "+i);
 assert.equal(report.step,(i+1)+"/7");assert.deepEqual([report.workers,report.osds,report.disks,report.mons,report.mgrs],[3,6,6,3,2]);assert.equal(report.title,(i+1)+". "+names[i]);assert.ok(report.caption.trim());
 if(i===1)assert.deepEqual((await state()).saved,[0,4]);
 if(i===5||i===6)assert.deepEqual((await state()).saved,[0,2,4]);
 await page.screenshot({path:resolve(out,viewport.width+"-"+mode+"-"+(i+1)+".png")});
 }
 await step(5);await settled(5);assert.deepEqual((await state()).saved,[0,2,4]);
 await page.keyboard.press("r");await page.waitForFunction(()=>Reveal.getCurrentSlide().querySelectorAll('[data-ov-store][data-saved=true]').length===0);
 await settled(5);assert.deepEqual((await state()).saved,[0,2,4]);
 await step(0);assert.equal(await page.locator('.ceph-overview-scene[data-overview-scene="5"] [data-running=true]').count(),0);
 }
 await page.goto(base+"/builder.html?profile=ceph-architecture-first");
 await page.waitForFunction(()=>document.getElementById("editor")&&!document.getElementById("editor").hidden);
 const actual=await page.evaluate(()=>{const P=StorageProfiles,p=P.active();return {name:p.name,ids:P.selectPages(p,StorageChapters.flatMap(x=>x.slides)).map(x=>x.id),steps:p.topics.reduce((n,t)=>n+t.steps.filter(s=>s.enabled).length,0)}});
 assert.equal(actual.name,"Ceph — Architecture First");assert.deepEqual(actual.ids,sequence);assert.equal(actual.steps,55);
 for(const id of ["ceph-overview","ceph-mon-existing","ceph-mgr-existing","ceph-objects-existing","ceph-pg-existing","ceph-crush-existing","ceph-write-existing"]){
 await page.goto(base+"/present.html?topic="+id+"&profile=ceph-architecture-first");
 const frame=page.frameLocator("#slide-frame");
 if(id==="ceph-overview")await frame.locator(".ceph-overview-scene").first().waitFor({state:"attached"});
 else if(id.endsWith("existing")&&["ceph-objects-existing","ceph-pg-existing","ceph-crush-existing"].includes(id))await frame.locator(".slides>section").first().waitFor({state:"attached"});
 else await frame.locator("#topic-"+id).waitFor({state:"attached"});
 }
 assert.deepEqual(errors,[]);await ctx.close();
 }
 console.log("CEPH OVERVIEW BROWSER QA PASS — inspect screenshots:",out);
}finally{await browser?.close();await new Promise(r=>server.close(r))}
