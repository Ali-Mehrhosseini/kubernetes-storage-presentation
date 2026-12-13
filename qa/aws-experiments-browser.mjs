/* AWS slide regression. Run from repository root: node qa/aws-experiments-browser.mjs */
import {chromium} from "playwright";
import {createServer} from "node:http";
import {readFile,mkdir} from "node:fs/promises";
import {resolve,extname,sep} from "node:path";
import assert from "node:assert/strict";
const root=resolve("."),out=resolve("visual-qa/aws-experiments");
await mkdir(out,{recursive:true});
const mime={".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"application/javascript; charset=utf-8",".svg":"image/svg+xml"};
const server=createServer(async(req,res)=>{try{const p=resolve(root,"."+decodeURIComponent(new URL(req.url,"http://localhost").pathname));if(!p.startsWith(root+sep)){res.writeHead(403);res.end();return}const bytes=await readFile(p);res.writeHead(200,{"content-type":mime[extname(p)]||"application/octet-stream"});res.end(bytes)}catch{res.writeHead(404);res.end()}});
await new Promise(r=>server.listen(0,"127.0.0.1",r));
const browser=await chromium.launch({headless:true,args:["--no-sandbox"]});
const sizes=[3,12,9,6,6,6,8,6,6,8],issues=[];
try{
 for(const engine of ["offline","native"]){
  const page=await browser.newPage({viewport:{width:1600,height:1000},reducedMotion:"no-preference"});page.on("pageerror",e=>issues.push(engine+": "+e.message));
  const url="http://127.0.0.1:"+server.address().port+"/drafts/aws-experiments.html"+(engine==="offline"?"?engine=offline":"");
  await page.goto(url+"#1/1");if(engine==="native")await page.waitForFunction(()=>document.body.classList.contains("native-engine"),null,{timeout:20000});
  await page.evaluate(()=>document.fonts.ready);
  for(let h=0;h<sizes.length;h++)for(let v=0;v<sizes[h];v++){
   await page.evaluate(hash=>location.hash=hash,"#"+(h+1)+"/"+(v+1));
   await page.waitForFunction(([h,v])=>{const p=document.querySelector(document.body.classList.contains("native-engine")?".reveal .slides section.present>section.present .page":"#stage>.page");return p?.dataset.slide===String(h)&&p?.dataset.step===String(v)},[h,v]);
   await page.waitForTimeout(730);
   const p=page.locator(engine==="native"?".reveal .slides section.present>section.present .page":"#stage>.page");
   const fit=await p.evaluate(el=>{const main=el.querySelector(".main"),foot=el.querySelector(".take"),a=main.getBoundingClientRect(),b=foot.getBoundingClientRect(),bad=[];for(const e of main.children){const r=e.getBoundingClientRect();if(r.bottom>b.top+1||r.top<a.top-1||r.left<a.left-1||r.right>a.right+1)bad.push(e.className?.baseVal||e.className)}for(const w of el.querySelectorAll(".rp-worker,.aws-lab-worker")){const a=w.getBoundingClientRect();for(const t of w.querySelectorAll("b,small,.rp-status")){const r=document.createRange();r.selectNodeContents(t);const x=r.getBoundingClientRect();if(x.left<a.left-1||x.right>a.right+1||x.top<a.top-1||x.bottom>a.bottom+1)bad.push(t.textContent)}}return{bad,workers:el.querySelectorAll(".rp-worker").length,broken:[...el.querySelectorAll("img")].filter(x=>!x.complete||!x.naturalWidth).map(x=>x.src)}});
   if(fit.bad.length||fit.broken.length||fit.workers&&fit.workers!==4)issues.push(engine+" "+(h+1)+"/"+(v+1)+" "+JSON.stringify(fit));
   assert.equal(await page.locator("#counter").textContent(),(v+1)+"/"+sizes[h]);
   if(h===1&&v>=2){
    const expected=[["wide",0],["send",1],["reply",1],["wide",0],["send",4],["reply",4],["wide",0],["send",8],["reply",8],["wide",0]][v-2],lab=p.locator(".checkout-lab");
    assert.equal(await lab.getAttribute("data-q-mode"),expected[0]);
    assert.equal(await lab.locator("button").count(),0);
    if(expected[1]){
     assert.equal(await lab.getAttribute("data-q-depth"),String(expected[1]));
     if(expected[0]==="reply"){
      await page.waitForTimeout(1000);
      assert.equal(await lab.locator(".q-cells .done").count(),0,"reply has not returned yet");
     }
     await page.waitForTimeout(expected[0]==="send"?3700:3000);
     assert.equal(await lab.locator(".q-cells .pending").count(),expected[0]==="reply"&&expected[1]===8?7:expected[1]);
     assert.equal(await lab.locator(".q-cells .done").count(),expected[0]==="reply"?1:0);
     assert.equal(await lab.locator(".q-packet").count(),0);
    }else assert.equal(await lab.locator(".q-card").count(),3);
   }
   if(h===3&&(v===3||v===5)){
    const pair=p.locator(".matched-io");
    assert.equal(await pair.locator(".matched-backend").count(),2);
    assert.equal(await pair.locator(".matched-fourth").count(),2);
    assert.match(await pair.locator(".matched-ceph").textContent(),/fio-ceph-rbd-data/);
    assert.match(await pair.locator(".matched-lh").textContent(),/fio-longhorn-data/);
    assert.match(await pair.locator(".matched-ceph").textContent(),/CRUSH weight 0/);
    assert.equal(await pair.locator(".matched-route").count(),6);
    assert.equal(await pair.locator(".matched-packet").count(),6);
    const results=await pair.locator(".matched-result strong").allTextContents();
    assert.deepEqual(results,v===3?["3,141","3,483"]:["126.6","127.2"]);
    const fit=await pair.evaluate(e=>{const r=e.getBoundingClientRect(),m=e.closest(".page").querySelector(".main").getBoundingClientRect();return r.top>=m.top-1&&r.bottom<=m.bottom+1&&r.left>=m.left-1&&r.right<=m.right+1});
    assert.ok(fit,"matched architecture and measured results must fit");
   }
   if(h===3&&(v===1||v===2)){
    const io=p.locator(".io-pattern"),mixed=v===1;
    assert.equal(await io.getAttribute("data-pattern"),mixed?"mixed":"sequential");
    await io.locator(".io-token").first().waitFor({state:"visible",timeout:3500});
    assert.equal(await p.locator(".rp-pod[data-io-kind]").count(),1);
    await page.waitForFunction(()=>document.querySelector(".page .io-pattern[data-complete=true]")&&Array.from(document.querySelectorAll(".io-pattern[data-complete=true]")).some(e=>e.getBoundingClientRect().width>0),null,{timeout:20000});
    assert.equal(await io.locator(".io-read-count").textContent(),mixed?"Reads 7":"Reads 0");
    assert.equal(await io.locator(".io-write-count").textContent(),mixed?"Writes 3":"Writes 8");
    const visited=await io.locator(".io-block").evaluateAll(nodes=>nodes.filter(n=>n.dataset.visit).map(n=>Number(n.dataset.block)));
    assert.deepEqual(visited,mixed?[0,1,2,3,5,6,9,11,12,14]:[0,1,2,3,4,5,6,7]);
    assert.equal(await io.locator(".io-token").count(),0);
    const fits=await io.evaluate(e=>{const b=e.getBoundingClientRect(),page=e.closest(".page"),main=page.querySelector(".main").getBoundingClientRect();return b.bottom<=main.bottom+1&&b.right<=main.right+1&&b.left>=main.left-1});
    assert.ok(fits,"logical pattern example fits main area");
   }
   if(h===2&&v>=3&&v<=6){
    const depth=[4,8,16,32][v-3],flow=p.locator(".qd-flow");
    assert.equal(await flow.getAttribute("data-depth"),String(depth));
    assert.equal(await flow.locator(".qd-enabled").count(),depth);
    assert.equal(await flow.locator(".qd-disabled").count(),32-depth);
    assert.equal(await p.locator(".rp-excluded").count(),1);
    const before=await flow.locator(".qd-token").evaluate(e=>e.getAnimations()[0]?.currentTime);
    await page.waitForTimeout(300);
    const after=await flow.locator(".qd-token").evaluate(e=>e.getAnimations()[0]?.currentTime);
    assert.ok(typeof before==="number"&&after>before,"queue flow clock must advance");
    const phaseChecks=await flow.evaluate((e,depth)=>{
     const anims=e.getAnimations({subtree:true});anims.forEach(a=>a.pause());
     const check=(time,key,count,slotClass,tokenClass)=>{anims.forEach(a=>a.currentTime=time);const visible=n=>Number(getComputedStyle(n).opacity)>.9;const phases=[...e.querySelectorAll(".qd-phase")].filter(visible);return phases.length===1&&phases[0].dataset.phase===key&&phases[0].querySelector("b").textContent.startsWith(String(count)+" ")&&visible(e.querySelector(slotClass))&&(!tokenClass||visible(e.querySelector(tokenClass)))};
     const results=[check(1000,"full",depth,".qd-original"),check(2700,"return",depth,".qd-original",".qd-ack"),check(5100,"free",depth-1,".qd-free"),check(7000,"submit",depth,".qd-new",".qd-token"),check(8500,"full",depth,".qd-original")];
     anims.forEach(a=>a.play());return results;
    },depth);
    assert.deepEqual(phaseChecks,[true,true,true,true,true],"completion, free and refill must be synchronized");
    const contained=await flow.evaluate(e=>{const a=e.getBoundingClientRect();return [...e.querySelectorAll(".qd-source,.qd-exchange,.qd-target,.qd-slot,.qd-status")].every(n=>{const b=n.getBoundingClientRect();return b.left>=a.left-1&&b.right<=a.right+1&&b.top>=a.top-1&&b.bottom<=a.bottom+1})});
    assert.ok(contained,"queue visualization must fit");
   }
   const collision=await p.evaluate(el=>{const a=el.querySelector(".take>div").getBoundingClientRect(),b=document.querySelector("#rail").getBoundingClientRect();return a.bottom>b.top&&a.left<b.right});
   if(collision)issues.push(engine+" "+(h+1)+"/"+(v+1)+" caption overlaps dock");
   if(["3/8","3/9","4/5","5/4","5/5","5/6","7/6","7/8","8/4","8/5","8/6"].includes((h+1)+"/"+(v+1))){
    const scene=p.locator(".experiment-intro"),plot=p.locator(".focus-chart canvas");
    await scene.waitFor({state:"visible",timeout:3000});
    assert.equal(await plot.isVisible(),false);
    await scene.locator("button").click();
    await plot.waitFor({state:"visible",timeout:3000});
    assert.equal(await scene.isVisible(),false);
   }
   assert.equal(await p.locator(".dc-paths,.focus-chart.with-paths").count(),0,"plots must not include paired backend diagrams");
   if(await p.locator(".focus-chart canvas:visible").count()){
    assert.equal(await p.locator(".focus-chart canvas").getAttribute("height"),"304","restore full chart height");
   }
   const routeIssues=await p.evaluate(el=>{const out=[],overlay=el.querySelector(".rp-overlay");if(!overlay)return out;
    const rects=[...el.querySelectorAll(".rp-head,.rp-apps,.rp-runtime,.rp-storage")].flatMap(e=>[...e.querySelectorAll("b,small,img,.rp-status")].map(n=>n.getBoundingClientRect()));
    for(const path of overlay.querySelectorAll(".aws-wire")){const matrix=path.getScreenCTM(),length=path.getTotalLength();if(!matrix||length<=0){out.push("missing route");continue}for(let s=2;s<length-2;s+=2){const p=path.getPointAtLength(s).matrixTransform(matrix);if(rects.some(r=>p.x>r.left+1&&p.x<r.right-1&&p.y>r.top+1&&p.y<r.bottom-1)){out.push("route crosses label");break}}}
    return out;});
   if(routeIssues.length)issues.push(engine+" "+(h+1)+"/"+(v+1)+" "+routeIssues.join(", "));
   await page.screenshot({path:out+"/"+engine+"-"+(h+1)+"-"+(v+1)+".png"});
  }
  for(const [preset,winner] of [["Checkout","Longhorn"],["Backup","Similar throughput"],["Four services","Ceph RBD"],["Spread services","Longhorn"],["Catalog","Ceph RBD"]]){
    await page.getByRole("button",{name:preset,exact:true}).click();
    assert.equal(await page.locator(".choice-output strong:visible").textContent(),winner);
  }
  await page.getByLabel("Priority",{exact:true}).selectOption("Write p99");
  assert.equal(await page.locator(".choice-output strong:visible").textContent(),"Longhorn");
  await page.getByLabel("Priority",{exact:true}).selectOption("Recovery");
  assert.match(await page.locator(".choice-output strong:visible").textContent(),/unresolved/);
  await page.locator("body").press("e");assert.ok(await page.locator("#notes").isVisible());await page.keyboard.press("Escape");assert.ok(!(await page.locator("#notes").isVisible()));
  await page.keyboard.press("d");assert.ok(await page.locator("body.dark").count());await page.keyboard.press("d");
  // Decision route: check both interactive plots, including all their focus buttons.
  const decisionURL=url.split("?")[0]+"?view=decision"+(engine==="offline"?"&engine=offline":"");
  for(const hash of ["#2/5","#7/4"]){
   await page.goto(decisionURL+hash);
   if(engine==="native")await page.waitForFunction(()=>document.body.classList.contains("native-engine"),null,{timeout:20000});
   const active=page.locator(engine==="native"?".reveal .slides section.present>section.present .page":"#stage>.page");
   await active.locator(".focus-chart canvas").waitFor({state:"visible",timeout:5000});
   for(const button of await active.locator(".fc-nav button").all()){
    await button.click();
    assert.equal(await active.locator(".dc-paths,.focus-chart.with-paths").count(),0);
    assert.equal(await active.locator(".focus-chart canvas").getAttribute("height"),"304");
   }
  }
  await page.close();
 }
 const reduced=await browser.newPage({viewport:{width:1280,height:800},reducedMotion:"reduce"});await reduced.goto("http://127.0.0.1:"+server.address().port+"/drafts/aws-experiments.html?engine=offline#3/2");await reduced.waitForSelector(".rp-packet",{state:"attached"});assert.equal(await reduced.locator(".rp-packet:visible").count(),0);await reduced.close();
 assert.deepEqual(issues,[]);console.log("AWS: all 70 steps checked in both engines; evidence drawer, theme and reduced motion checked.");
}finally{await browser.close();await new Promise(r=>server.close(r))}
