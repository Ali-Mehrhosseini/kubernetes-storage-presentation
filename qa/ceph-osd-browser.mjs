// From repo root: npm install --no-save playwright reveal.js@5.2.1
// npx playwright install chromium; node qa/ceph-osd-browser.mjs
import {chromium} from "playwright";
import {createServer} from "node:http";
import {readFile,mkdir} from "node:fs/promises";
import {resolve,extname,sep} from "node:path";
import assert from "node:assert/strict";
const root=resolve("."),out=resolve("visual-qa/ceph-osd-order");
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
 const wait=async n=>{await page.waitForFunction(n=>window.Reveal?.isReady()&&Number(Reveal.getCurrentSlide()?.dataset.orderScene)===n,n);await page.waitForTimeout(1000)};
 const disk=async i=>page.evaluate(i=>Reveal.getCurrentSlide().querySelector('[data-order-disk="'+i+'"] .ord-saved').textContent,i);
 const waitSaved=async(i,order)=>page.waitForFunction(([i,order])=>Reveal.getCurrentSlide().querySelector('[data-order-disk="'+i+'"] .ord-saved').textContent.includes(order),[i,order],{timeout:25000});
 const step=async i=>{await page.locator(".step-pill").nth(i).click();await wait(i)};
 for(const mode of ["slide","scroll"]){
 await page.goto(base+"/drafts/ceph-beginner-deck.html?view="+mode+"#/ceph-osd-1");await wait(0);
 for(let i=0;i<5;i++){
 if(i)await step(i);
 const report=await page.evaluate(()=>{
 const s=Reveal.getCurrentSlide(),stage=s.querySelector(".ord-stage").getBoundingClientRect(),p=s.querySelector(".ord-page").getBoundingClientRect(),f=s.querySelector(".ord-caption")?.getBoundingClientRect(),hero=s.querySelector(".ord-machine"),editorial=s.querySelector(".ord-editorial");
 const inside=(a,b)=>a.left>=b.left-2&&a.top>=b.top-2&&a.right<=b.right+2&&a.bottom<=b.bottom+2;
 const visible=[...s.querySelectorAll(".ord-item:not(.ord-hidden)")];
 const cards=visible.filter(e=>!e.classList.contains("ord-worker"));
 const overlaps=(a,b)=>a.left<b.right-1&&a.right>b.left+1&&a.top<b.bottom-1&&a.bottom>b.top+1;
 const issues=[];
 for(const a of cards){const r=a.getBoundingClientRect();if(!inside(r,stage))issues.push("stage overflow "+a.dataset.id)}
 for(let j=0;j<cards.length;j++)for(let k=j+1;k<cards.length;k++)if(overlaps(cards[j].getBoundingClientRect(),cards[k].getBoundingClientRect()))issues.push("overlap "+cards[j].dataset.id+" "+cards[k].dataset.id);
 for(const w of visible.filter(e=>e.classList.contains("ord-worker"))){const title=(w.querySelector("b")||w.querySelector(".ord-hero-badge")).getBoundingClientRect();for(const a of cards)if(overlaps(title,a.getBoundingClientRect()))issues.push("worker title overlap "+a.dataset.id)}
 if(f&&(!inside(f,p)||f.top<stage.bottom-2))issues.push("footer collision");
 if(hero){
 const machines=[...s.querySelectorAll(".ord-machine")],mb=machines.map(e=>e.getBoundingClientRect());
 if(f||!editorial||!inside(editorial.getBoundingClientRect(),stage)||mb.some(b=>!inside(b,stage)||overlaps(b,editorial.getBoundingClientRect())))issues.push("machine/editorial/footer collision");
 if(machines.length!==(Number(s.dataset.orderScene)===1?1:2))issues.push("wrong machine count");
 for(const a of cards)if(mb.filter(b=>inside(a.getBoundingClientRect(),b)).length!==1)issues.push("card must belong to exactly one machine "+a.dataset.id);
 if(machines.length===2){
 const own=(id,w)=>inside(s.querySelector('[data-id="'+id+'"]').getBoundingClientRect(),s.querySelector('[data-id="'+w+'"]').getBoundingClientRect());
 if(!own("ord-db","w2")||!own("ord-client","w2")||!own("ord-osd-0","w1")||!own("ord-disk-0","w1"))issues.push("incorrect machine placement");
 }
 }
 const rail=document.querySelector(".slide-step-rail").getBoundingClientRect();
 if(rail.left<0||rail.right>innerWidth+1)issues.push("navigation rail clipped");
 for(const img of s.querySelectorAll(".ord-item:not(.ord-hidden) img"))if(!img.naturalWidth)issues.push("missing icon "+img.src);
 return {issues,step:document.querySelector(".step-count").textContent,caption:s.querySelector(".ord-caption")?.textContent||"",hero:!!hero,editorial:editorial?.textContent||"",oldMenu:!!document.querySelector("[data-cine-play],[data-cine-speed],#replay,#restart")};
 });
 assert.deepEqual(report.issues,[],mode+" scene "+i);assert.equal(report.step,(i+1)+"/5");assert.equal(!!report.caption.trim(),i===0||i===4);assert.equal(report.hero,i>0&&i<4);if(report.hero)assert.ok(report.editorial.trim());assert.equal(report.oldMenu,false);
 await page.screenshot({path:resolve(out,viewport.width+"-"+mode+"-"+(i+1)+".png")});
 }
 await step(0);
 const routeOn=async k=>page.waitForFunction(k=>Reveal.getCurrentSlide().querySelector('[data-order-route="'+k+'"]')?.classList.contains("ord-on"),k,{timeout:25000});
 const order=async id=>page.waitForFunction(id=>Reveal.getCurrentSlide().dataset.orderCurrent===String(id),id,{timeout:25000});
 await routeOn("net0");await routeOn("disk0");await routeOn("shop");assert.equal(await page.evaluate(()=>Reveal.getCurrentSlide().querySelector("[data-order-db]").textContent),"Order #1042 · MySQL");
 assert.match(await disk(0),/#1042/);assert.match(await disk(2),/#1043/);assert.match(await disk(4),/#1044/);
 await step(1);await routeOn("focus0");await routeOn("focus1");
 await page.waitForFunction(()=>!Reveal.getCurrentSlide().querySelector('[data-order-route="focus0"]').classList.contains("ord-on"));
 await routeOn("focus0");
 await step(2);await routeOn("net0");
 const alignment=await page.evaluate(()=>{const g=Reveal.getCurrentSlide().querySelector('[data-order-route="net0"]'),path=g.querySelector(".ord-rail"),packet=g.querySelector(".ord-motion-packet");const p=new DOMPoint(0,0).matrixTransform(packet.getCTM()).matrixTransform(path.getCTM().inverse());const length=path.getTotalLength();let min=Infinity;for(let i=0;i<=200;i++){const a=path.getPointAtLength(length*i/200);min=Math.min(min,Math.hypot(p.x-a.x,p.y-a.y))}return {min,visible:getComputedStyle(packet).visibility}});
 assert.equal(alignment.visible,"visible");assert.ok(alignment.min<2,"motion follows exact path");
 await routeOn("disk0");await page.waitForFunction(()=>Reveal.getCurrentSlide().querySelector('[data-order-disk="0"]').dataset.committed==="true");
 assert.match(await disk(0),/#1042/);
 await step(3);await routeOn("request");await routeOn("readUp");assert.match(await disk(0),/#1042/);
 await routeOn("response");await routeOn("dbReturn");
 await page.waitForFunction(()=>Reveal.getCurrentSlide().querySelector("[data-order-db]").textContent.includes("Returned"));assert.match(await disk(0),/#1042/);
 await step(4);await order(1043);await routeOn("net2");await order(1044);await routeOn("net4");
 assert.match(await disk(0),/#1042/);assert.match(await disk(2),/#1043/);assert.match(await disk(4),/#1044/);
 await page.screenshot({path:resolve(out,viewport.width+"-"+mode+"-three-orders.png")});
 await step(0);
 assert.equal(await page.locator('.ceph-order-scene[data-order-scene="4"] .ord-on').count(),0);
 }
 assert.deepEqual(errors,[]);await ctx.close();
 }
 console.log("CEPH OSD ORDER BROWSER QA PASS — inspect screenshots:",out);
}finally{await browser?.close();await new Promise(r=>server.close(r))}
