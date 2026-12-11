// From repo root: npm install --no-save playwright reveal.js@5.2.1 gsap@3.13.0
// npx playwright install chromium; node qa/ceph-osd-browser.mjs
import {chromium} from "playwright";
import {createServer} from "node:http";
import {readFile,mkdir} from "node:fs/promises";
import {resolve,extname,sep} from "node:path";
import assert from "node:assert/strict";
const root=resolve("."),out=resolve("visual-qa/ceph-osd-cinema");
await mkdir(out,{recursive:true});
for(const [pkg,version] of [["reveal.js","5.2.1"],["gsap","3.13.0"]]){
 assert.equal(JSON.parse(await readFile(resolve(root,"node_modules",pkg,"package.json"),"utf8")).version,version);
}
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
 await ctx.route("https://cdn.jsdelivr.net/npm/**",async route=>{
  const u=new URL(route.request().url()),m=u.pathname.match(/^\/npm\/(reveal\.js|gsap)@[^/]+\/(.+)$/);
  if(!m)return route.continue();
  const p=resolve(root,"node_modules",m[1],m[2]);
  await route.fulfill({path:p,contentType:mime[extname(p)]||"application/octet-stream"});
 });
 const page=await ctx.newPage(),errors=[];page.on("pageerror",e=>errors.push(String(e)));
 const base="http://127.0.0.1:"+server.address().port;
 const wait=async n=>{await page.waitForFunction(n=>window.Reveal?.isReady()&&Number(Reveal.getCurrentSlide()?.dataset.cineScene)===n&&window.CephOSDCinema?.state.scene===n,n)};
 const seek=async t=>page.evaluate(t=>CephOSDCinema.seek(t),t);
 const state=async()=>page.evaluate(()=>{
  const s=Reveal.getCurrentSlide(),svg=s.querySelector("[data-cine-host] svg");
  const visible=k=>Number(svg.querySelector('[data-part="'+k+'"]')?.getAttribute("opacity"))>.99;
  return {stored:[0,1,2,3,4,5].flatMap(k=>["A","B","C"].filter(l=>visible("stored-"+k+"-"+l)).map(l=>k+":"+l)),osds:[0,1,2,3,4,5].filter(k=>visible("osd-"+k)),received:visible("client-result"),pending:visible("pending-A"),time:CephOSDCinema.state.time};
 });
 const expected=[[],[],[],["0:A","0:B","0:C"],["0:A","0:B","0:C"],["0:A","0:B","0:C","2:A","4:A"],["0:A","0:B","0:C","2:A","4:A"]];
 for(const mode of ["slide","scroll"]){
  await page.goto(base+"/drafts/ceph-beginner-deck.html?view="+mode+"#/ceph-osd-1");await wait(0);
  assert.equal(await page.evaluate(()=>CephOSDCinema.state.ready),true,"GSAP loaded");
  await page.evaluate(()=>window.qaWorld=Reveal.getCurrentSlide().querySelector("[data-cine-host] svg"));
  const checkpoints=await page.evaluate(()=>CephOSDCinema.checkpoints);
  assert.equal(checkpoints.length,8);
  for(let i=0;i<7;i++){
   if(i){await page.locator(".step-pill").nth(i).click();await wait(i)}
   await seek(checkpoints[i+1]-.001);
   const report=await page.evaluate(()=>{
    const s=Reveal.getCurrentSlide(),world=s.querySelector("[data-cine-host] svg"),page=s.querySelector(".page").getBoundingClientRect(),stage=s.querySelector(".cine-stage").getBoundingClientRect(),footer=s.querySelector(".cine-takeaway").getBoundingClientRect();
    const inside=(a,b)=>a.left>=b.left-2&&a.top>=b.top-2&&a.right<=b.right+2&&a.bottom<=b.bottom+2;
    return {sameWorld:window.qaWorld===world,step:document.querySelector(".step-count").textContent,footerOK:inside(footer,page)&&footer.top>=stage.bottom-2,icons:world.querySelectorAll("image").length,viewBox:world.getAttribute("viewBox"),accent:getComputedStyle(s.querySelector(".cine-takeaway strong")).color};
   });
   assert.equal(report.sameWorld,true,"One persistent live world");
   assert.equal(report.step,(i+1)+"/7");assert.ok(report.footerOK);assert.equal(report.icons,4);
   assert.equal(report.viewBox,"0 0 1120 430");assert.equal(report.accent,"rgb(185, 28, 28)");
   assert.deepEqual((await state()).stored,expected[i]);
   await page.screenshot({path:resolve(out,viewport.width+"-"+mode+"-"+(i+1)+".png"),animations:"disabled"});
  }
  assert.equal((await state()).osds.length,6);
  await page.locator(".step-pill").nth(2).click();await wait(2);await seek(11);
  const alignment=await page.evaluate(()=>{
   const s=Reveal.getCurrentSlide(),p=s.querySelector('[data-part="flight-inA"]'),r=s.querySelector('[data-route="incoming"]'),m=p.getAttribute("transform").match(/translate\(([-.\d]+) ([-.\d]+)\)/);
   const x=+m[1],y=+m[2],len=r.getTotalLength();let min=Infinity;
   for(let i=0;i<=1000;i++){const q=r.getPointAtLength(len*i/1000);min=Math.min(min,Math.hypot(x-q.x,y-q.y))}
   return {min,opacity:p.getAttribute("opacity")};
  });
  assert.equal(alignment.opacity,"1");assert.ok(alignment.min<2,"Packet must track actual SVG path: "+alignment.min);
  await seek(13.9);assert.equal((await state()).pending,true);assert.deepEqual((await state()).stored,[]);
  await page.locator(".step-pill").nth(3).click();await wait(3);
  await seek(17.2);assert.deepEqual((await state()).stored,[]);
  await seek(18);assert.deepEqual((await state()).stored,["0:A"]);
  await seek(21);assert.deepEqual((await state()).stored,["0:A","0:B"]);
  await seek(23);assert.deepEqual((await state()).stored,expected[3]);
  await page.locator(".step-pill").nth(4).click();await wait(4);await seek(27.5);
  assert.deepEqual((await state()).stored,expected[4]);await seek(31);
  assert.equal((await state()).received,true);assert.deepEqual((await state()).stored,expected[4]);
  await page.locator(".step-pill").nth(5).click();await wait(5);await seek(37);
  assert.deepEqual((await state()).stored,expected[4]);await seek(38);
  assert.deepEqual((await state()).stored,["0:A","0:B","0:C","2:A"]);await seek(41);assert.deepEqual((await state()).stored,expected[5]);
  await page.locator(".step-pill").nth(2).click();await wait(2);assert.deepEqual((await state()).stored,[]);
  const active=()=>page.locator("section.present[data-cine-scene]");
  await active().locator("[data-cine-play]").click();await page.waitForTimeout(500);
  await active().locator("[data-cine-play]").click();const paused=(await state()).time;
  await page.waitForTimeout(200);assert.equal((await state()).time,paused);
  await active().locator("[data-cine-reset]").click();assert.equal((await state()).time,9);
  await page.locator(".step-pill").nth(3).click();await wait(3);assert.equal(await page.evaluate(()=>CephOSDCinema.state.playing),false);
  await page.locator("#next-chapter").click();await page.waitForFunction(()=>Reveal.getCurrentSlide()?.id==="ceph-objects");
  assert.equal(await page.evaluate(()=>CephOSDCinema.state.playing),false);
 }
 await page.goto(base+"/builder.html");await page.locator('[data-topic="ceph-osd-test"]').waitFor();
 await page.evaluate(()=>{const P=StorageProfiles,titles=StorageLessons["ceph-osd-test"].steps;P.save([...P.load().filter(p=>p.id!=="qa-cinema"),{id:"qa-cinema",name:"QA only",topics:[{id:"ceph-osd-test",enabled:true,steps:[{title:titles[4],enabled:true},{title:titles[1],enabled:true}]}]}])});
 await page.goto(base+"/drafts/ceph-osd-test.html?view=slide&profile=qa-cinema");await wait(4);
 assert.equal(await page.locator(".step-count").textContent(),"1/2");
 await page.locator(".step-pill").nth(1).click();await wait(1);assert.equal(await page.locator(".step-count").textContent(),"2/2");
 assert.deepEqual(errors,[],"Browser JavaScript errors");
 await ctx.close();
 }
 console.log("OSD CINEMA BROWSER QA PASS — inspect screenshots:",out);
}finally{await browser?.close();await new Promise(r=>server.close(r))}
