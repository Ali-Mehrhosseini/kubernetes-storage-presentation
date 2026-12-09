import {chromium} from "playwright";
import {createServer} from "node:http";
import {readFile,mkdir} from "node:fs/promises";
import {resolve,extname,sep} from "node:path";
import assert from "node:assert/strict";
const root=resolve("."),out=resolve("visual-qa/pv-pvc-scroll/providers");await mkdir(out,{recursive:true});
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


 assert.equal(plan.find(p=>p.id==="storage-providers").count,6);
 assert.ok(plan.findIndex(p=>p.id==="static-yaml")<plan.findIndex(p=>p.id==="storage-providers"));assert.ok(plan.findIndex(p=>p.id==="storage-providers")<plan.findIndex(p=>p.id==="roles"));
 for(let i=0;i<6;i++){
  await go("storage-providers",i);await page.waitForTimeout(500);
  const scene=page.locator(".provider-story");
  assert.equal(await scene.locator('[data-shown="true"]').count(),Math.min(i+1,5));
  assert.equal(await scene.locator('[data-selected="true"]').count(),i===5?1:0);
  assert.equal(await scene.getAttribute("data-selected-provider"),i===5?"longhorn":"");
  const rows=await scene.locator("[data-provider-driver]").evaluateAll(els=>els.map(e=>e.dataset.providerDriver));
  assert.deepEqual(rows,["ebs.csi.aws.com","pd.csi.storage.gke.io","cinder.csi.openstack.org","rbd.csi.ceph.com","driver.longhorn.io"]);
  const geometry=await scene.evaluate(root=>[...root.querySelectorAll('[data-provider-row][data-shown="true"]')].map(row=>{
   const cards=[...row.children].filter(e=>e.tagName==="rect"),paths=[...row.querySelectorAll("[data-provider-link]")],labels=[...row.querySelectorAll("[data-label-block]")];
   const arrows=paths.map((p,j)=>{const a=p.getPointAtLength(0),b=p.getPointAtLength(p.getTotalLength()),left=cards[j].getBBox(),right=cards[j+1].getBBox();return {length:p.getTotalLength(),startGap:a.x-left.x-left.width,endGap:right.x-b.x,centered:Math.abs(a.y-(left.y+left.height/2))<.1&&Math.abs(b.y-a.y)<.1,trim:p.style.strokeDasharray!==""}});
   const textFits=labels.every((g,j)=>{const c=cards[j].getBBox(),icon=g.querySelector("[data-label-icon]").getBBox();return [...g.querySelectorAll("text")].every(t=>{const b=t.getBBox();return b.x>=icon.x+icon.width+8&&b.x+b.width<=c.x+c.width-6&&b.y>=c.y&&b.y+b.height<=c.y+c.height})});
   return {arrows,textFits};
  }));
  assert.ok(geometry.every(g=>g.textFits&&g.arrows.length===2&&g.arrows.every(a=>a.centered&&a.trim&&a.startGap>=9&&a.endGap>=7&&a.length>=50)),JSON.stringify(geometry));
  await page.screenshot({path:resolve(out,viewport.width+"-providers-"+i+".png")});
 }
 await go("storage-providers",1);assert.equal(await page.locator('.provider-story [data-shown="true"]').count(),2);assert.equal(await page.locator('.provider-story [data-selected="true"]').count(),0);
 assert.deepEqual(errors,[]);await ctx.close();
}console.log("CSI PROVIDERS QA PASS")}finally{await browser.close();server.close()}
