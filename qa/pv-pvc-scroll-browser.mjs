import {chromium} from "playwright";
import {createServer} from "node:http";
import {readFile,mkdir} from "node:fs/promises";
import {resolve,extname,sep} from "node:path";
import assert from "node:assert/strict";
const root=resolve("."),out=resolve("visual-qa/pv-pvc-scroll");await mkdir(out,{recursive:true});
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
 assert.equal(plan.length,9);assert.equal(plan.reduce((n,p)=>n+p.count,0),27);
 const go=async(id,phase)=>{
  await page.evaluate(({id,phase})=>{const sections=[...document.querySelectorAll("section[data-stage]")],index=sections.findIndex(s=>s.dataset.stage===id),v=StorageScrollDeck.getViewportElement(),total=sections.reduce((n,s)=>n+Number(s.dataset.phases),0),offset=sections.slice(0,index).reduce((n,s)=>n+Number(s.dataset.phases),0);v.scrollTop=Math.max(0,Math.min(v.scrollHeight-v.clientHeight,(offset+phase+.5)/total*v.scrollHeight-v.clientHeight/2))},{id,phase});
  await page.waitForFunction(({id,phase})=>StorageScrollDeck.getCurrentSlide()?.dataset.stage===id&&StorageScrollDeck.getCurrentSlide()?.dataset.phase===String(phase),{id,phase});
 };
 await go("why",0);await page.mouse.move(viewport.width/2,viewport.height/2);const delta=await page.evaluate(()=>StorageScrollDeck.getViewportElement().clientHeight);await page.mouse.wheel(0,delta);await page.waitForFunction(()=>StorageScrollDeck.getCurrentSlide()?.dataset.stage==="why"&&StorageScrollDeck.getCurrentSlide()?.dataset.phase==="1");
 for(const p of plan){for(let i=0;i<p.count;i++){await go(p.id,i);const section=page.locator('section[data-stage="'+p.id+'"]');if(p.id==="static-yaml"&&i===1){assert.equal(await section.locator('[data-field="pv-mode"].highlight').count(),1);assert.equal(await section.locator('[data-link="pv-mode--claim-mode"]').count(),1)}if(p.id==="dynamic-yaml"&&i===3)assert.equal(await section.locator('[data-link="volume-name--mount-name"]').count(),1);if(p.id==="persistence"&&i===1)assert.match(await section.textContent(),/Deleted/);if(p.id==="persistence"&&i===2)assert.match(await section.textContent(),/Replacement Pod/);await page.screenshot({path:resolve(out,viewport.width+"-"+p.id+"-"+i+".png")})}}
 await go("static-yaml",3);await go("static-yaml",0);assert.equal(await page.locator('section[data-stage="static-yaml"] [data-link]').count(),0);
 await go("static-yaml",2);await page.locator("[data-mode]").click();await page.waitForFunction(()=>!StorageScrollDeck.isScrollView()&&StorageScrollDeck.getCurrentSlide()?.dataset.phase==="2");
 await page.locator("[data-mode]").click();await page.waitForFunction(()=>StorageScrollDeck.isScrollView()&&StorageScrollDeck.getCurrentSlide()?.dataset.phase==="2");
 await go("quiz",1);await page.locator('section[data-stage="quiz"] button[data-value="B"]').click();assert.match(await page.locator('section[data-stage="quiz"]').textContent(),/Correct!/);
 assert.deepEqual(errors,[]);await ctx.close();
}console.log("PV_PVC_SCROLL_BROWSER_QA PASS")}finally{await browser.close();server.close()}
