import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFile, mkdir } from "node:fs/promises";
import { resolve, extname, sep } from "node:path";
import assert from "node:assert/strict";

const root=resolve("."), out=resolve("visual-qa/longhorn-step-rail");
await mkdir(out,{recursive:true});
const mime={".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"application/javascript; charset=utf-8",".svg":"image/svg+xml",".png":"image/png"};
const draft="/drafts/longhorn-architecture-intro.html";
const server=createServer(async(req,res)=>{
  try{
    const url=new URL(req.url,"http://localhost");
    const path=resolve(root,"."+decodeURIComponent(url.pathname));
    if(!path.startsWith(root+sep)){res.writeHead(403);res.end();return}
    let bytes=await readFile(path);
    if(url.searchParams.has("static-test")){
      // Remove only the final slide's fragment classes to exercise the one-step case.
      const source=bytes.toString();
      const start=source.indexOf('<section id="lh-lesson-18"');
      const end=source.indexOf('</section>',start);
      assert.ok(start>=0&&end>start);
      bytes=Buffer.from(source.slice(0,start)+source.slice(start,end).replace(/class="fragment"/g,'class="static-test-fragment"')+source.slice(end));
    }
    res.writeHead(200,{"content-type":mime[extname(path)]||"application/octet-stream"});
    res.end(bytes);
  }catch{res.writeHead(404);res.end()}
});
await new Promise(r=>server.listen(0,"127.0.0.1",r));
const origin="http://127.0.0.1:"+server.address().port;
const browser=await chromium.launch({headless:true,args:["--no-sandbox"]});
try{
  for(const viewport of [{width:1280,height:720},{width:1920,height:1080},{width:375,height:812}]){
    const ctx=await browser.newContext({viewport,reducedMotion:"no-preference"});
    await ctx.route("https://cdn.jsdelivr.net/npm/reveal.js@5.2.1/**",async route=>{
      const name=new URL(route.request().url()).pathname.split("reveal.js@5.2.1/")[1];
      await route.fulfill({path:resolve(root,"node_modules/reveal.js",name),contentType:mime[extname(name)]||"application/octet-stream"});
    });
    const page=await ctx.newPage(),errors=[];
    page.on("pageerror",error=>errors.push(String(error)));
    await page.goto(origin+draft);
    await page.waitForFunction(()=>window.Reveal?.isReady()&&Reveal.isScrollView());
    const rail=page.locator(".slide-step-rail"),pills=rail.locator(".step-pill");
    const check=async(h,step,total)=>{
      await page.waitForFunction(({h,step,total})=>{
        const rail=document.querySelector(".slide-step-rail"),buttons=[...rail.querySelectorAll(".step-pill")];
        return Reveal.getIndices().h===h&&rail.classList.contains("is-visible")&&buttons.length===total&&buttons[step]?.getAttribute("aria-current")==="step"&&rail.querySelector(".step-count").textContent===(step+1)+"/"+total;
      },{h,step,total});
      assert.equal(await rail.locator('[aria-current="step"]').count(),1);
      const geometry=await page.evaluate(()=>{
        const stage=Reveal.getCurrentSlide().querySelector(".wide-page,.page");
        return {stage:stage?.getBoundingClientRect().right,rail:document.querySelector(".slide-step-rail").getBoundingClientRect().left};
      });
      if(geometry.stage!==undefined)assert.ok(geometry.stage<=geometry.rail+1,"step rail must not cover the slide canvas: "+JSON.stringify(geometry));
    };
    const go=async (h,target)=>{
      // Authored leaves remain identifiable after Reveal flattens Scroll View.
      assert.equal(await page.locator("#"+target).count(),1,"Missing authored slide "+target);
      console.log("Longhorn navigation target",h,target);
      await page.locator("#lh-page-select").selectOption(String(h));
      try{await page.waitForFunction(({h,target})=>Reveal.getIndices().h===h&&Reveal.getCurrentSlide()?.id===target,{h,target})}
      catch(error){
        console.error("Navigation mismatch",JSON.stringify(await page.evaluate(()=>({indices:Reveal.getIndices(),active:Reveal.getCurrentSlide()?.id,hash:location.hash}))));
        await page.screenshot({path:resolve(out,viewport.width+"-navigation-failure-"+h+".png")}).catch(()=>{});
        throw error;
      }
    };
    assert.equal(await page.evaluate(()=>Reveal.getConfig().scrollProgress),false);
    assert.equal(await page.locator(".modern-scroll-pill,.reveal-scroll .scrollbar").count(),0);
    await check(0,0,5);
    await pills.nth(3).click();await check(0,3,5);
    assert.equal(await page.evaluate(()=>Reveal.getIndices().f),2);
    await pills.nth(0).click();await check(0,0,5);
    assert.equal(await page.evaluate(()=>Reveal.getIndices().f),-1);
    await page.mouse.move(5,5);
    await page.mouse.wheel(0,viewport.height);
    await check(0,1,5);
    await go(8,"lh-lesson-8-overview");await check(8,0,4);
    await pills.nth(3).click();await check(8,3,4);
    assert.equal(await page.evaluate(()=>Reveal.getIndices().v),3);
    await pills.nth(1).click();await check(8,1,4);
    await go(9,"lh-lesson-9-overview");await check(9,0,6);
    await pills.nth(5).click();await check(9,5,6);
    assert.equal(await page.evaluate(()=>Reveal.getIndices().v),5);
    await pills.nth(2).hover();
    assert.notEqual(await pills.nth(2).evaluate(e=>getComputedStyle(e,"::after").content),"none");
    await page.mouse.move(5,5);
    assert.equal(await pills.nth(2).evaluate(e=>getComputedStyle(e,"::after").content),"none");
    await page.screenshot({path:resolve(out,viewport.width+"-vertical.png")});
    await go(11,"lh-lesson-10-overview");await check(11,0,4);
    await pills.nth(3).click();await check(11,3,4);
    await go(7,"lh-lesson-7");await check(7,0,3);
    await pills.nth(2).click();await check(7,2,3);
    await page.mouse.move(5,5);
    await page.screenshot({path:resolve(out,viewport.width+"-fragments.png")});
    assert.deepEqual(errors,[]);
    await ctx.close();
  }
  const ctx=await browser.newContext({viewport:{width:1280,height:720}});
  await ctx.route("https://cdn.jsdelivr.net/npm/reveal.js@5.2.1/**",async route=>{
    const name=new URL(route.request().url()).pathname.split("reveal.js@5.2.1/")[1];
    await route.fulfill({path:resolve(root,"node_modules/reveal.js",name),contentType:mime[extname(name)]||"application/octet-stream"});
  });
  const page=await ctx.newPage();
  await page.goto(origin+draft+"?static-test");
  await page.waitForFunction(()=>window.Reveal?.isReady());
  await page.locator("#lh-page-select").selectOption("19");
  await page.waitForFunction(()=>Reveal.getIndices().h===19&&Reveal.getCurrentSlide()?.id==="lh-lesson-18"&&document.querySelector(".slide-step-rail").inert);
  assert.equal(await page.locator(".step-pill").count(),0);
  assert.equal(await page.locator(".slide-step-rail").evaluate(e=>getComputedStyle(e).pointerEvents),"none");
  await ctx.close();
  console.log("Longhorn slide-step rail browser QA passed");
}finally{await browser.close();await new Promise(r=>server.close(r))}
