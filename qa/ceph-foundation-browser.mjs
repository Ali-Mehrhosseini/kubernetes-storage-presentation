// Run from the repository root with playwright and reveal.js@5.2.1 installed.
import {chromium} from "playwright";
import {createServer} from "node:http";
import {readFile,mkdir} from "node:fs/promises";
import {resolve,extname,sep} from "node:path";
import assert from "node:assert/strict";
const root=resolve("."),out=resolve("visual-qa/ceph-foundation");
await mkdir(out,{recursive:true});
const mime={".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"application/javascript; charset=utf-8",".svg":"image/svg+xml",".png":"image/png"};
const version=JSON.parse(await readFile(resolve(root,"node_modules/reveal.js/package.json"),"utf8")).version;
assert.equal(version,"5.2.1","Use the exact draft's Reveal.js version");
const server=createServer(async(req,res)=>{try{const p=resolve(root,"."+decodeURIComponent(new URL(req.url,"http://localhost").pathname));if(!p.startsWith(root+sep)){res.writeHead(403);res.end();return}const bytes=await readFile(p);res.writeHead(200,{"content-type":mime[extname(p)]||"application/octet-stream"});res.end(bytes)}catch{res.writeHead(404);res.end()}});
await new Promise(r=>server.listen(0,"127.0.0.1",r));
let browser;
try{
 browser=await chromium.launch({headless:true,args:["--no-sandbox"]});
 for(const viewport of [{width:1280,height:720},{width:1728,height:900}]){
  const ctx=await browser.newContext({viewport,deviceScaleFactor:1,reducedMotion:"no-preference"});
  await ctx.route("https://cdn.jsdelivr.net/npm/reveal.js@5.2.1/**",async route=>{
   const name=new URL(route.request().url()).pathname.split("/reveal.js@5.2.1/")[1];
   const p=resolve(root,"node_modules/reveal.js",name);
   await route.fulfill({path:p,contentType:mime[extname(p)]||"application/octet-stream"});
  });
  const page=await ctx.newPage(),errors=[];
  page.on("pageerror",e=>errors.push(String(e)));
  const ids=["ceph-1","ceph-foundation-step-2","ceph-foundation-step-3"];
  for(const mode of ["slide","scroll"]){
   await page.goto("http://127.0.0.1:"+server.address().port+"/drafts/ceph-architecture-intro.html?view="+mode+"#/ceph-1");
   await page.waitForFunction(()=>window.Reveal?.isReady()&&Reveal.getCurrentSlide()?.id==="ceph-1");
   await page.evaluate(()=>document.fonts.ready);
   for(let j=0;j<3;j++){
    if(j){await page.locator(".slide-step-rail .step-pill").nth(j).click();await page.waitForFunction(id=>Reveal.getCurrentSlide()?.id===id,ids[j]);}
    await page.waitForTimeout(1000);
    const report=await page.evaluate(()=>{
     const s=Reveal.getCurrentSlide(),stage=s.querySelector(".f1-stage"),issues=[],visible=e=>e&&e.getBoundingClientRect().width>0&&Number(getComputedStyle(e.closest(".f1-worker")||e).opacity)>.1;
     const bounds=stage.getBoundingClientRect(),inside=(a,b)=>a.left>=b.left-2&&a.top>=b.top-2&&a.right<=b.right+2&&a.bottom<=b.bottom+2;
     for(const e of s.querySelectorAll(".f1-worker,.f1-editorial,.f1-rados"))if(visible(e)&&!inside(e.getBoundingClientRect(),bounds))issues.push("stage overflow: "+e.className);
     for(const card of s.querySelectorAll(".f1-osd,.f1-disk,.f1-rados"))if(visible(card)){
      const rect=card.getBoundingClientRect(),icon=card.querySelector(".f1-icon"),text=card.querySelector("b"),small=card.querySelector("small");
      for(const x of [icon,text,small])if(x&&!inside(x.getBoundingClientRect(),rect))issues.push("card overflow: "+x.textContent);
      if(icon&&text&&text.getBoundingClientRect().left-icon.getBoundingClientRect().right<5)issues.push("icon/text overlap");
      if(icon?.querySelector("img")&&!icon.querySelector("img").naturalWidth)issues.push("official icon missing");
     }
     for(const p of s.querySelectorAll(".f1-rail,.f1-wide-wire path")){
      const mat=p.getScreenCTM(),length=p.getTotalLength();if(!mat)continue;
      for(let d=3;d<length-3;d+=2){const a=p.getPointAtLength(d),q=new DOMPoint(a.x,a.y).matrixTransform(mat);
       for(const el of s.querySelectorAll(".f1-worker-title,.f1-osd,.f1-disk,.f1-rados,.f1-write-label"))if(visible(el)){
        const b=el.getBoundingClientRect();if(q.x>b.left+2&&q.x<b.right-2&&q.y>b.top+2&&q.y<b.bottom-2)issues.push("connector crosses "+el.className);
       }
      }
     }
     return {issues,step:document.querySelector(".step-count")?.textContent,badge:s.querySelector(".step-badge").textContent,osds:s.querySelectorAll(".f1-osd").length};
    });
    assert.deepEqual(report.issues,[],mode+" scene "+j);
    assert.equal(report.step,(j+1)+"/3");assert.equal(report.badge,"STEP "+(j+1)+" / 3");assert.equal(report.osds,j===0?0:3);
    await page.screenshot({path:resolve(out,viewport.width+"-"+mode+"-"+(j+1)+".png"),animations:"disabled"});
   }
   await page.locator(".slide-step-rail .step-pill").nth(1).click();
   await page.waitForFunction(()=>Reveal.getCurrentSlide()?.id==="ceph-foundation-step-2");
   await page.waitForTimeout(850);
   const moving=await page.evaluate(async()=>{const p=Reveal.getCurrentSlide().querySelector(".f1-data");const a=p.getAnimations().find(x=>x.animationName==="f1-write");if(!a)return false;a.pause();a.currentTime=500;const first=getComputedStyle(p).transform;a.currentTime=1500;const second=getComputedStyle(p).transform;a.play();return first!==second});
   assert.ok(moving,"Data packet moves along the write path");
   await page.emulateMedia({reducedMotion:"reduce"});
   assert.equal(await page.locator("#ceph-foundation-step-2 .f1-stored").evaluate(e=>getComputedStyle(e).opacity),"1");
   await page.emulateMedia({reducedMotion:"no-preference"});
  }
  assert.deepEqual(errors,[],"Browser JavaScript errors");
  await ctx.close();
 }
 console.log("CEPH FOUNDATION BROWSER QA PASS — inspect screenshots in",out);
}finally{await browser?.close();await new Promise(r=>server.close(r))}
