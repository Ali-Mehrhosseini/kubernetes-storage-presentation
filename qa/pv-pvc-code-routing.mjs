import {chromium} from "playwright";
import {createServer} from "node:http";
import {readFile,mkdir} from "node:fs/promises";
import {resolve,extname,sep} from "node:path";
import assert from "node:assert/strict";
const root=resolve("."),out=resolve("visual-qa/pv-pvc-scroll/code-routing");await mkdir(out,{recursive:true});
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

 for(const [id,count] of [["static-yaml",8],["dynamic-yaml",4]])for(let phase=0;phase<count;phase++){
  await go(id,phase);await page.waitForTimeout(500);
  const result=await page.evaluate(()=>{
   const root=StorageScrollDeck.getCurrentSlide().querySelector(".linked-code"),r=root.getBoundingClientRect(),sx=r.width/root.offsetWidth,sy=r.height/root.offsetHeight;
   const box=b=>({l:(b.left-r.left)/sx,t:(b.top-r.top)/sy,r:(b.right-r.left)/sx,b:(b.bottom-r.top)/sy});
   const windows=[...root.querySelectorAll(".code-window")],glyphs=[];
   for(const panel of windows){const walker=document.createTreeWalker(panel.querySelector(".code-lines"),NodeFilter.SHOW_TEXT);let n;while(n=walker.nextNode()){for(const m of n.nodeValue.matchAll(/\S+/g)){const range=document.createRange();range.setStart(n,m.index);range.setEnd(n,m.index+m[0].length);for(const br of range.getClientRects())glyphs.push(box(br))}}}
   const paths=[...root.querySelectorAll("[data-link]")].map(e=>{const points=JSON.parse(e.dataset.routePoints),kind=e.dataset.routeKind,collisions=[];for(let i=1;i<points.length;i++){const [x,y]=points[i-1],[u,v]=points[i];for(const g of glyphs){if(Math.abs(x-u)<.1?(x>g.l-1&&x<g.r+1&&Math.max(y,v)>g.t&&Math.min(y,v)<g.b):(y>g.t-1&&y<g.b+1&&Math.max(x,u)>g.l&&Math.min(x,u)<g.r))collisions.push(g)}}return {id:e.dataset.link,kind,collisions:collisions.length,points}});
   return {fallback:root.dataset.routeFallback,panels:windows.map(p=>({file:p.dataset.file,fit:p.dataset.codeFits,size:getComputedStyle(p.querySelector(".code-lines")).fontSize})),paths};
  });
  const expected=id==="static-yaml"?[0,0,1,1,2,1,1,4][phase]:[1,0,1,1][phase];
  assert.equal(result.paths.length,expected,JSON.stringify(result));assert.equal(result.fallback,"false",JSON.stringify(result));assert.ok(result.paths.every(p=>p.collisions===0),JSON.stringify(result));assert.equal(new Set(result.panels.map(p=>p.size)).size,1);assert.ok(result.panels.every(p=>p.fit==="true"),JSON.stringify(result));console.log(id,phase,JSON.stringify(result));await page.screenshot({path:resolve(out,viewport.width+"-"+id+"-"+phase+".png")});
 }
 assert.deepEqual(errors,[]);await ctx.close();
}console.log("YAML ROUTING QA PASS")}finally{await browser.close();server.close()}
