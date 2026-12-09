import {chromium} from "playwright";
import {createServer} from "node:http";
import {readFile,mkdir} from "node:fs/promises";
import {resolve,extname,sep} from "node:path";
import assert from "node:assert/strict";
const root=resolve("."),out=resolve("visual-qa/pv-pvc-scroll/provision-focus");await mkdir(out,{recursive:true});
const mime={".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"application/javascript; charset=utf-8",".svg":"image/svg+xml",".png":"image/png"};
const server=createServer(async(req,res)=>{try{let p=resolve(root,"."+decodeURIComponent(new URL(req.url,"http://localhost").pathname));if(!p.startsWith(root+sep)){res.writeHead(403);res.end();return}const bytes=await readFile(p);res.writeHead(200,{"content-type":mime[extname(p)]||"application/octet-stream"});res.end(bytes)}catch{res.writeHead(404);res.end()}});
await new Promise(r=>server.listen(0,"127.0.0.1",r));const origin="http://127.0.0.1:"+server.address().port;
const browser=await chromium.launch({headless:true,args:["--no-sandbox"]});
try{for(const viewport of [{width:1280,height:720},{width:1920,height:1080}]){
 const ctx=await browser.newContext({viewport,reducedMotion:"no-preference"});
 await ctx.route("https://cdn.jsdelivr.net/npm/reveal.js@5.1.0/dist/**",async route=>{const name=new URL(route.request().url()).pathname.split("/dist/").pop();await route.fulfill({path:resolve(root,"node_modules/reveal.js/dist",name),contentType:mime[extname(name)]||"application/octet-stream"})});
 const page=await ctx.newPage(),errors=[];page.on("pageerror",e=>errors.push(String(e)));
 await page.goto(origin+"/slides/kubernetes/pv-pvc-scroll.html");
 await page.waitForFunction(()=>document.body.dataset.ready==="true");
 const plan=await page.evaluate(()=>[...document.querySelectorAll("section[data-stage]")].map(s=>({id:s.dataset.stage,count:Number(s.dataset.phases)})));
 assert.equal(plan.length,10);assert.equal(plan.reduce((n,p)=>n+p.count,0),47);
 const go=async(id,phase)=>{
  await page.evaluate(({id,phase})=>{const sections=[...document.querySelectorAll("section[data-stage]")],index=sections.findIndex(s=>s.dataset.stage===id),v=StorageScrollDeck.getViewportElement(),total=sections.reduce((n,s)=>n+Number(s.dataset.phases),0),offset=sections.slice(0,index).reduce((n,s)=>n+Number(s.dataset.phases),0);v.scrollTop=Math.max(0,Math.min(v.scrollHeight-v.clientHeight,(offset+phase+.5)/total*v.scrollHeight-v.clientHeight/2))},{id,phase});
  await page.waitForFunction(({id,phase})=>StorageScrollDeck.getCurrentSlide()?.dataset.stage===id&&StorageScrollDeck.getCurrentSlide()?.dataset.phase===String(phase),{id,phase});
 };



 assert.equal(plan.find(p=>p.id==="provisioning").count,11);
 const expected=["overview","pvc","overview","sc","overview","csi","overview","pv","overview","pod","overview"];
 for(let i=0;i<11;i++){await go("provisioning",i);await page.waitForTimeout(720);
 const scene=page.locator(".provision-focus-story");
 assert.equal(await scene.getAttribute("data-focus-resource"),expected[i]);
 const result=await scene.evaluate(root=>{const detail=root.querySelector(".provision-focus-detail"),panel=detail.querySelector(".code-window"),box=e=>e.getBoundingClientRect(),last=panel?.querySelector(".code-line:last-child"),node=root.querySelector('[data-focused="true"]'),n=node?box(node):null,d=box(detail);return {active:detail.getAttribute("aria-hidden"),node:node?.dataset.focusNode||null,shown:root.querySelectorAll('[data-shown="true"]').length,fit:panel?.dataset.codeFits,last:!!last&&box(last).bottom<=box(panel).bottom+1,overlap:n?Math.min(n.right,d.right)-Math.max(n.left,d.left):0,text:detail.textContent,transform:getComputedStyle(root.querySelector(".provision-camera")).transform}});
 assert.equal(result.active,expected[i]==="overview"?"true":"false");if(expected[i]!=="overview"){assert.equal(result.node,expected[i]);assert.ok(result.overlap<=2,"Focus card overlaps detail: "+JSON.stringify(result));assert.notEqual(result.transform,"matrix(1, 0, 0, 1, 0, 0)");if(expected[i]!=="csi"){assert.equal(result.fit,"true",JSON.stringify(result));assert.ok(result.last,JSON.stringify(result))}else assert.match(result.text,/CSI CreateVolume/)}
 const activeEdges=await scene.getAttribute("data-active-edges");
 const expectedEdges=["","","select","","provisioner,create","","bind,represents","","uses","","io"][i];
 assert.equal(activeEdges,expectedEdges);
 if(expectedEdges){
  const readMotion=()=>scene.evaluate(root=>{const svg=root.querySelector(".provision-focus-graph svg");const groups=[...root.querySelectorAll('[data-edge-active="true"]')];return {clock:svg.getCurrentTime(),paused:svg.animationsPaused(),positions:groups.flatMap(g=>[...g.querySelectorAll(".connector-payload")].map(e=>{const m=e.getCTM();return [m.e,m.f]})),visible:groups.every(g=>g.querySelector("[data-edge-packets]").getAttribute("opacity")==="1")};});
  const first=await readMotion();await page.waitForTimeout(230);const second=await readMotion();assert.ok(first.visible&&!second.paused&&second.clock>first.clock);assert.notDeepEqual(first.positions,second.positions);
 }else assert.equal(await scene.locator('[data-edge-packets][opacity="1"]').count(),0);
 if(i===7)assert.match(result.text,/volumeHandle:/);if(i===9)assert.match(result.text,/claimName: shop-pvc/);if(i===10)assert.equal(result.shown,6);
 await page.screenshot({path:resolve(out,viewport.width+"-focus-"+i+".png")});
 }
 await go("provisioning",3);await page.waitForTimeout(700);assert.equal(await page.locator(".provision-focus-story").getAttribute("data-focus-resource"),"sc");await go("provisioning",2);assert.equal(await page.locator(".provision-focus-story").getAttribute("data-focus-resource"),"overview");
 assert.deepEqual(errors,[]);await ctx.close();
}console.log("PROVISION FOCUS QA PASS")}finally{await browser.close();server.close()}
