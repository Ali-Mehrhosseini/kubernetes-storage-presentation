/* Real browser regression for the pinned Ceph deck. Run from repository root with Playwright installed. */
import {chromium} from "playwright";
import {createServer} from "node:http";
import {readFile,mkdir} from "node:fs/promises";
import {resolve,extname,sep} from "node:path";
import assert from "node:assert/strict";
const root=resolve("."),out=resolve("visual-qa/ceph-pixel");
await mkdir(out,{recursive:true});
const mime={".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"application/javascript; charset=utf-8",".svg":"image/svg+xml",".png":"image/png"};
const server=createServer(async(req,res)=>{try{
 const p=resolve(root,"."+decodeURIComponent(new URL(req.url,"http://localhost").pathname));if(!p.startsWith(root+sep)){res.writeHead(403);res.end();return}
 const bytes=await readFile(p);res.writeHead(200,{"content-type":mime[extname(p)]||"application/octet-stream"});res.end(bytes)
}catch{res.writeHead(404);res.end()}});
await new Promise(r=>server.listen(0,"127.0.0.1",r));
const origin="http://127.0.0.1:"+server.address().port,base=origin+"/drafts/ceph-beginner-deck.html?view=scroll#/";
const browser=await chromium.launch({headless:true,args:["--no-sandbox"]});
const ctx=await browser.newContext({viewport:{width:1280,height:720},reducedMotion:"no-preference"});
const page=await ctx.newPage(),errors=[],regressions=[];page.on("pageerror",e=>errors.push(String(e)));page.on("console",m=>{if(m.type()==="error")console.error("Browser console:",m.text())});
let visit=0;
async function open(hash,recap=false){
 // Unique query forces a fresh document for every deep-link test, rather than a hash-only navigation.
 const u=new URL(base+hash);u.searchParams.set("qaVisit",String(++visit));if(recap)u.searchParams.set("recap","1");
 await page.goto(u.toString(),{waitUntil:"domcontentloaded"});
 await page.waitForFunction(()=>window.CephDeckBoot?.state==="ready"&&window.Reveal?.isReady(),null,{timeout:15000});
 await page.evaluate(()=>document.fonts.ready);
 const expected=hash.startsWith("ceph-client")?"slide-ceph-architecture":hash.startsWith("ceph-overview")?"slide-cluster-overview":hash;
 try{await page.waitForFunction(id=>Reveal.getCurrentSlide()?.id===id,expected,{timeout:5000})}
 catch(error){
  const actual=await page.evaluate(()=>Reveal.getCurrentSlide()?.id);
  regressions.push("Deep link "+hash+": "+actual+" instead of "+expected);console.error(regressions.at(-1));
  await page.screenshot({path:out+"/failure-deep-link-"+visit+".png"});
  // Continue independently testing the requested scene; the recorded assertion still fails the job.
  await page.evaluate(id=>{const el=document.getElementById(id);if(!el)throw Error("Missing slide "+id);const pos=Reveal.getIndices(el);Reveal.slide(pos.h,pos.v||0,-1)},expected);
  await page.waitForFunction(id=>Reveal.getCurrentSlide()?.id===id,expected,{timeout:5000});
 }
}
async function step(n){assert.equal(await page.evaluate(n=>window.setSlideStep(Reveal.getCurrentSlide(),n),n),true)}
async function visiblePacket(){return page.evaluate(()=>[...Reveal.getCurrentSlide().querySelectorAll(".px-packet:not([hidden]),[data-vr-packet]:not([hidden])")].filter(e=>e.getBoundingClientRect().width>0).map(e=>({label:e.textContent,transform:e.style.transform})))}
try{
 await open("ceph-overview-chapter");
 await step(6);
 const phone=page.locator("[data-ph-stage]");
 await page.waitForFunction(()=>document.querySelector('[data-ph-packet="order"]:not([hidden])')?.style.transform.includes("translate3d("));
 assert.equal(await phone.locator("[data-ph-worker]").count(),3);
 assert.equal(await phone.locator('[data-ph-node^="osd"]').count(),6);
 assert.equal(await phone.locator('[data-ph-node^="disk"]').count(),6);
 const stageSize=await phone.evaluate(e=>[e.offsetWidth,e.offsetHeight]);assert.deepEqual(stageSize,[1184,430]);
 await page.waitForFunction(()=>document.querySelector("[data-ph-stage]").dataset.phAct==="3");
 assert.match(await phone.locator("[data-ph-map]").textContent(),/osd.0/);
 await page.waitForFunction(()=>document.querySelector("[data-ph-stage]").dataset.phCopies==="1");
 assert.equal(await phone.locator('[data-saved="true"]').count(),1);
 await page.waitForFunction(()=>["rep2","rep4"].every(id=>!document.querySelector('[data-ph-packet="'+id+'"]').hidden));
 await page.waitForFunction(()=>document.querySelector("[data-ph-stage]").dataset.phCopies==="3");
 assert.equal(await phone.locator('[data-saved="true"]').count(),3);
 await page.waitForFunction(()=>document.querySelector("[data-ph-order]").textContent==="Order Saved ✓");
 assert.deepEqual(await phone.locator('[data-saved="true"]').evaluateAll(es=>es.map(e=>e.dataset.phNode)),["disk0","disk2","disk4"]);
 await page.screenshot({path:out+"/overview-phone-order-confirmed.png"});
 await page.waitForFunction(()=>document.querySelector("[data-ph-stage]").dataset.phAct==="1");
 assert.equal(await phone.locator('[data-saved="true"]').count(),0);
 await step(7);
 assert.equal(await phone.locator('[data-ph-packet]:not([hidden])').count(),0);
 await step(6);
 await page.waitForFunction(()=>document.querySelector('[data-ph-packet="order"]:not([hidden])')?.style.transform.includes("translate3d("));
 await open("ceph-client-step-3");
 assert.equal(await page.evaluate(()=>Reveal.getCurrentSlide().id),"slide-ceph-architecture");
 // Preserve the deep-link assertion, but do not let one navigation defect prevent animation QA.
 try{
   await page.waitForFunction(()=>Reveal.getCurrentSlide().dataset.step==="3",null,{timeout:3000});
   assert.equal(await page.evaluate(()=>Reveal.getCurrentSlide().dataset.step),"3");
 }catch(error){
   regressions.push("Step 3 deep link: "+await page.evaluate(()=>Reveal.getCurrentSlide().dataset.step)+" instead of 3");
   console.error(regressions.at(-1));
   await page.screenshot({path:out+"/failure-step-3-deep-link.png"});
 }
 assert.equal(await page.locator("mpath,animateMotion,.fragment,[data-auto-animate]").count(),0);
 await step(3);
 await page.waitForFunction(()=>document.querySelectorAll('#ceph-client-step-3 .px-timeline-item[data-revealed="true"]').length===4);
 await page.screenshot({path:out+"/03-cumulative-write.png"});
 assert.equal(await page.locator('#ceph-client-step-3 .px-timeline-item[data-revealed="true"]').count(),4);
 await step(4);
 assert.equal(await page.locator("[data-rbd-offset]").textContent(),"6 MiB");
 await page.waitForTimeout(1400);
 assert.equal(await page.locator("[data-rbd-offset]").textContent(),"6 MiB","Manual offset must not auto-glide");
 await page.locator("#rbd-offset-slider").evaluate(e=>{e.value="8";e.dispatchEvent(new Event("input",{bubbles:true}))});
 assert.equal(await page.locator("[data-rbd-index]").textContent(),"2");
 assert.equal(await page.locator("[data-rbd-internal]").textContent(),"0 MiB");
 await page.locator('[data-rbd-preset="9.5"]').click();
 assert.equal(await page.locator("[data-rbd-internal]").textContent(),"1.5 MiB");
 await page.screenshot({path:out+"/04-mapping-explorer.png"});
 assert.equal(await page.evaluate(()=>window.setSlideStep(Reveal.getCurrentSlide(),5)),true,"Translation restored to the default teaching sequence");
 await step(4);
 await page.evaluate(()=>document.activeElement?.blur());
 await page.keyboard.press("ArrowDown");
 assert.equal(await page.evaluate(()=>window.cephActiveScene()?.id),"ceph-client-step-4","Explorer advances to concrete block translation");
 assert.equal(await page.locator(".step-count").textContent(),"4/7");
 await page.keyboard.press("ArrowDown");
 assert.equal(await page.evaluate(()=>window.cephActiveScene()?.id),"ceph-client-step-5","Translation advances to map lookup");
 await page.keyboard.press("ArrowUp");
 assert.equal(await page.evaluate(()=>window.cephActiveScene()?.id),"ceph-client-step-4","Reverse navigation returns to translation");
 const lookupStart=Date.now();
 await step(6);
 const lookup=page.locator("[data-map-lesson]");
 await page.waitForFunction(()=>document.querySelector("[data-map-lesson]")?.dataset.beat==="0");
 assert.equal(await lookup.locator("[data-ml-cache]").getAttribute("data-ready"),"false");
 assert.equal(await lookup.locator("[data-ml-osd]").count(),6);
 assert.equal(await lookup.locator(".ml-disk").count(),6);
 assert.equal(await lookup.locator('[data-ml-osd][data-role="none"]').count(),6);
 assert.equal(await lookup.locator("[data-ml-worker]").count(),3);
 assert.equal(await lookup.locator("[data-ml-primary]").isHidden(),true);
 const packet=lookup.locator("[data-ml-packet]");
 const initial=await packet.evaluate(e=>e.style.transform);
 await page.waitForFunction(first=>{const p=document.querySelector("[data-ml-packet]");return p&&!p.hidden&&p.style.transform!==first},initial);
 await page.waitForFunction(()=>document.querySelector("[data-map-lesson]")?.dataset.beat==="2");
 assert.ok(Date.now()-lookupStart>=1700,"Map reply begins after request");
 assert.equal(await lookup.locator("[data-ml-cache]").getAttribute("data-ready"),"false","Cache updates on arrival");
 await page.waitForFunction(()=>document.querySelector("[data-map-lesson] [data-vr-result]")?.dataset.selected==="true");
 assert.ok(Date.now()-lookupStart>=7000,"Primary selection follows reply and PG calculation");
 await page.waitForFunction(()=>document.querySelector("[data-ml-osd]")?.dataset.ccActive==="true");
 assert.match(await lookup.locator("[data-vr-result]").textContent(),/osd.0/);
 assert.match(await lookup.locator("[data-ml-pg]").textContent(),/PG 3/);
 assert.match(await lookup.locator("[data-ml-crush-detail]").textContent(),/\[0, 2, 4\]/);
 assert.deepEqual(await lookup.locator('[data-ml-osd][data-role="replica"]').evaluateAll(es=>es.map(e=>e.dataset.mlOsd)),["2","4"]);
 assert.equal(await lookup.locator('[data-ml-osd][data-role="other"]').count(),3);
 assert.match(await lookup.locator("[data-vr-map]").textContent(),/Knows all OSDs/);
 assert.equal(await lookup.locator('[data-ml-osd][data-available="true"]').count(),6);
 assert.equal(await lookup.locator('[data-ml-osd][data-cc-active="true"]').count(),1);
 assert.equal(await lookup.locator('[data-cc-part="osd0"]').getAttribute("data-cc-active"),"true");
 assert.equal(await lookup.locator('[data-ml-osd]:not(:has(.ml-icon))').count(),0);
 assert.match(await lookup.locator("[data-vr-map-status]").getAttribute("aria-label"),/primary selected locally/);
 assert.equal(await lookup.locator("[data-ml-driver] [data-vr-map]").count(),1,"Map belongs inside RBD driver");
 assert.equal(await lookup.locator(".vr-client-inspector,.cc-shop,.cc-disk").count(),0,"No unrelated diagram elements");
 assert.equal(await lookup.locator('[data-ml-route="target"]').count(),0,"Local computation is not a network transfer");
 const lookupIssues=await lookup.evaluate(root=>{
  const stage=root.querySelector(".ml-stage"),footer=root.querySelector(".ml-explanation"),issues=[];
  if(stage.offsetWidth!==1184||stage.offsetHeight!==390||footer.offsetWidth!==1184||footer.offsetHeight!==96)issues.push("Wrong native dimensions");
  const box=e=>e.getBoundingClientRect(),outside=(a,b)=>a.left<b.left-1||a.right>b.right+1||a.top<b.top-1||a.bottom>b.bottom+1;
  for(const el of root.querySelectorAll(".ml-monitor,.ml-worker,.ml-driver,.ml-osd,.ml-disk,.ml-memory,.ml-crush,.ml-explanation>div")){if(el.scrollWidth>el.clientWidth+2||el.scrollHeight>el.clientHeight+2)issues.push("Overflow: "+el.textContent);if(el.closest(".ml-stage")&&outside(box(el),box(stage)))issues.push("Outside stage: "+el.textContent)}
  const labels=[...root.querySelectorAll(".ml-stage b,.ml-stage small,.ml-badge,.ml-number,.ml-device,.ml-primary,.ml-monitor p")].filter(e=>e.getBoundingClientRect().width&&getComputedStyle(e).visibility!=="hidden").map(e=>{const range=document.createRange();range.selectNodeContents(e);return {label:e.textContent,rect:range.getBoundingClientRect()}});
  for(const path of root.querySelectorAll("[data-ml-route]")){const m=path.getScreenCTM(),length=path.getTotalLength();if(!m||length<=0){issues.push("Missing route");continue}for(let d=2;d<length-2;d+=2){const pt=path.getPointAtLength(d).matrixTransform(m);for(const l of labels)if(pt.x>l.rect.left+1&&pt.x<l.rect.right-1&&pt.y>l.rect.top+1&&pt.y<l.rect.bottom-1)issues.push("Route "+path.dataset.mlRoute+" crosses "+l.label)}}
  return [...new Set(issues)]
 });
 assert.deepEqual(lookupIssues,[],"Lookup layout and routes");
 await page.screenshot({path:out+"/06-cached-map.png"});
 await page.waitForTimeout(2600);
 assert.equal(await lookup.locator("[data-ml-cache]").getAttribute("data-ready"),"true","Final map state remains visible");
 assert.equal(await lookup.locator('[data-ml-osd][data-role="primary"]').count(),1);
 assert.equal(await packet.isHidden(),true,"No data packet during local placement");
 await step(7);
 await page.waitForFunction(()=>{const p=document.querySelector('[data-vr-scene="write"] [data-vr-packet]');return p&&!p.hidden&&p.style.transform.includes("translate3d(")});
 const first=await page.locator('[data-vr-scene="write"] [data-vr-packet]').evaluate(e=>e.style.transform);
 await page.waitForFunction(first=>{const p=document.querySelector('[data-vr-scene="write"] [data-vr-packet]');return !p.hidden&&p.style.transform!==first},first);
 await page.waitForFunction(()=>document.querySelector('[data-vr-scene="write"] [data-cc-stored]')?.dataset.ccStored==="true");
 assert.match(await page.locator('[data-vr-scene="write"] [data-vr-result]').textContent(),/Primary local write complete/);
 await page.screenshot({path:out+"/07-direct-write.png"});
 await page.evaluate(()=>document.activeElement?.blur());
 await page.keyboard.press("ArrowDown");
 await page.waitForFunction(()=>window.cephActiveScene()?.id==="ceph-client-step-7");
 assert.equal(await page.locator(".step-count").textContent(),"7/7");
 await step(8);
 const read=page.locator('[data-vr-scene="read"]');
 await page.waitForFunction(()=>[...document.querySelectorAll('[data-vr-scene="read"] [data-vr-read-route]')].every(p=>p.getAttribute("d")));
 async function auditRead(){
   const report=await read.evaluate(root=>{
     const routes=[...root.querySelectorAll("[data-vr-read-route]")];
     return routes.map(p=>({id:p.dataset.vrReadRoute,length:p.getTotalLength(),opacity:Number(getComputedStyle(p).opacity),stroke:getComputedStyle(p).stroke}));
   });
   assert.equal(report.length,6);
   for(const p of report){assert.ok(p.length>0&&p.opacity>=.7,"Invisible read route "+JSON.stringify(p));assert.equal(p.stroke,"rgb(124, 58, 237)")}
   assert.equal(await read.locator("[data-cc-stored]").getAttribute("data-cc-stored"),"true");
 }
 await auditRead();
 // Rendered text bounds, icon collisions and read path intersections in the active VR scene.
 const geometry=await read.evaluate(root=>{
   const issues=[],stage=root.querySelector(".cc-stage"),s=stage.getBoundingClientRect();
   const visible=e=>{const b=e.getBoundingClientRect(),c=getComputedStyle(e);return b.width>0&&b.height>0&&c.visibility!=="hidden"&&c.display!=="none"};
   const textRect=e=>{const r=document.createRange();r.selectNodeContents(e);return r.getBoundingClientRect()};
   const overlaps=(a,b)=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1;
   const outside=(a,b)=>a.left<b.left-1||a.top<b.top-1||a.right>b.right+1||a.bottom>b.bottom+1;
   const labels=[];
   for(const node of stage.querySelectorAll(".cc-node,.cc-worker-head")){
     const b=node.getBoundingClientRect(),name=node.dataset.ccPart||node.textContent.trim();
     const text=[...node.querySelectorAll("b,small,.cc-modified")].filter(visible).map(e=>({label:e.textContent.trim(),rect:textRect(e)}));
     const icons=[...node.querySelectorAll(".cc-icon,.cc-drive,.cc-shop-art")].filter(visible).map(e=>e.getBoundingClientRect());
     for(let i=0;i<text.length;i++){
       const t=text[i];labels.push(t);
       if(outside(t.rect,b)||outside(t.rect,s))issues.push("Label outside card/stage: "+name+" / "+t.label);
       if(icons.some(icon=>overlaps(icon,t.rect)))issues.push("Icon collision: "+name+" / "+t.label);
       for(const other of text.slice(i+1))if(overlaps(t.rect,other.rect))issues.push("Text overlap: "+t.label+" / "+other.label);
     }
   }
   for(const p of root.querySelectorAll("[data-vr-read-route]")){
     const matrix=p.getScreenCTM(),length=p.getTotalLength();if(!matrix)continue;
     const hit=new Set();
     for(let d=0;d<=length;d+=2){
       const point=p.getPointAtLength(d).matrixTransform(matrix);
       for(const t of labels)if(point.x>t.rect.left+1&&point.x<t.rect.right-1&&point.y>t.rect.top+1&&point.y<t.rect.bottom-1)hit.add(t.label);
     }
     for(const label of hit)issues.push("Read route "+p.dataset.vrReadRoute+" intersects "+label);
   }
   return issues;
 });
 if(geometry.length){regressions.push(...geometry);console.error("Rendered geometry:",geometry)}
 await page.screenshot({path:out+"/08-read-path.png"});
 await page.waitForTimeout(8400);
 await auditRead();
 await page.evaluate(()=>document.activeElement?.blur());
 await page.keyboard.press("ArrowUp");
 assert.equal(await page.evaluate(()=>Reveal.getCurrentSlide().dataset.step),"7");
 await page.keyboard.press("ArrowDown");
 assert.equal(await page.evaluate(()=>Reveal.getCurrentSlide().dataset.step),"8");
 assert.equal(await page.evaluate(()=>window.setSlideStep(Reveal.getCurrentSlide(),9)),false,"Recap should be optional");
 for(const n of [2,3,4,5,6,7,8]){
  await step(n);
  const clipped=await page.evaluate(()=>{const panel=window.cephActiveScene(),stage=panel.querySelector(".px-stage");if(!stage)return [];const b=stage.getBoundingClientRect();return [...stage.querySelectorAll(".px-card")].filter(e=>{const r=e.getBoundingClientRect();return r.left<b.left-1||r.right>b.right+1||r.top<b.top-1||r.bottom>b.bottom+1||e.scrollHeight>e.clientHeight+2}).map(e=>e.textContent)});
  assert.deepEqual(clipped,[],"Clipped cards in client step "+n);
 }
 await page.evaluate(()=>document.activeElement?.blur());
 await page.keyboard.press("ArrowDown");
 await page.waitForFunction(()=>Reveal.getCurrentSlide()?.id==="slide-placement-group");
 async function auditBeginnerPlacement(kind,phase){
   await page.waitForFunction(({kind,phase})=>{const s=window.cephActiveScene()?.querySelector("[data-bp-stage]");return s?.dataset.bpKind===kind&&s?.dataset.bpPhase===String(phase)},{kind,phase});
   const issues=await page.evaluate(()=>{
     const p=window.cephActiveScene(),stage=p.querySelector("[data-bp-stage]"),foot=p.querySelector(".bp-footer"),canvas=p.querySelector(".bp-page"),issues=[];
     const box=e=>e.getBoundingClientRect(),outside=(a,b)=>a.left<b.left-1||a.right>b.right+1||a.top<b.top-1||a.bottom>b.bottom+1;
     if(stage.offsetWidth!==1184||stage.offsetHeight!==430)issues.push("Wrong beginner placement stage geometry");
     if(outside(box(stage),box(canvas))||outside(box(foot),box(canvas))||box(stage).bottom>box(foot).top+1)issues.push("Stage/footer overlap or outside slide");
     for(const e of stage.querySelectorAll(".bp-box,.bp-bin,.bp-object-chip,.bp-map-row,.bp-worker,.bp-osd,.bp-disk,.pgx-group-bin,.pgx-object")){if(e.hidden)continue;
       if(outside(box(e),box(stage))||e.scrollWidth>e.clientWidth+2||e.scrollHeight>e.clientHeight+2)issues.push("Clipped beginner placement card: "+e.textContent);
     }
     return issues;
   });
   assert.deepEqual(issues,[],"Beginner "+kind+" step "+phase);
 }
 const pgStage=page.locator(".bp-scene.present [data-pgv-stage]");
 await page.waitForFunction(()=>document.querySelector(".bp-scene.present [data-pgv-mode]")?.dataset.pgvProgress==="0");
 assert.equal(await pgStage.locator("[data-pgv-object]").count(),8);
 assert.equal(await pgStage.locator("[data-pgv-vault]").count(),4);
 assert.equal(await page.locator(".step-count").textContent(),"1/4");
 await page.screenshot({path:out+"/pg-basics-scatter.png"});
 await page.keyboard.press("ArrowDown");
 await page.waitForFunction(()=>document.querySelector(".bp-scene.present [data-pgv-mode]")?.dataset.pgvProgress==="1");
 assert.equal(await page.locator(".step-count").textContent(),"2/4");
 assert.equal(await pgStage.locator('[data-pgv-object][data-locked="true"]').count(),8);
 assert.deepEqual(await pgStage.locator("[data-pgv-object]").evaluateAll(es=>es.map(e=>[Number(e.dataset.pgvObject),Number(e.dataset.pgvPg)]).sort((a,b)=>a[0]-b[0])),[[1,3],[2,0],[3,2],[4,1],[5,3],[6,0],[7,1],[8,2]]);
 const groupIssues=await pgStage.evaluate(stage=>{const issues=[],b=stage.getBoundingClientRect(),outside=(a,c)=>a.left<c.left-1||a.top<c.top-1||a.right>c.right+1||a.bottom>c.bottom+1;for(const e of stage.querySelectorAll("[data-pgv-object]")){const v=stage.querySelector('[data-pgv-vault="'+e.dataset.pgvPg+'"]');if(outside(e.getBoundingClientRect(),v.getBoundingClientRect())||outside(e.getBoundingClientRect(),b))issues.push(e.textContent)}return issues});
 assert.deepEqual(groupIssues,[],"Objects must land inside assigned PGs");
 await page.screenshot({path:out+"/pg-basics-convergence.png"});
 await page.keyboard.press("ArrowUp");
 await page.waitForFunction(()=>document.querySelector(".bp-scene.present [data-pgv-mode]")?.dataset.pgvProgress==="0");
 assert.equal(await pgStage.locator('[data-pgv-object][data-locked="true"]').count(),0);
 await page.keyboard.press("ArrowDown");
 await page.waitForFunction(()=>document.querySelector(".bp-scene.present [data-pgv-mode]")?.dataset.pgvProgress==="1");
 await page.keyboard.press("ArrowDown");
 assert.equal(await page.locator(".step-count").textContent(),"3/4");
 await page.waitForFunction(()=>document.querySelector(".bp-scene.present [data-pgv-hash]")?.dataset.pgvHashPhase==="1");
 assert.match(await page.locator(".bp-scene.present .pgc-formula").last().textContent(),/11 ÷ 4 = 2 · 2 × 4 = 8\s*11 − 8 = 3/);
 await page.waitForFunction(()=>document.querySelector('.bp-scene.present [data-bp-pg="3"]')?.dataset.pgvArrived==="true");
 assert.equal(await page.locator(".bp-scene.present [data-bp-pg='3'] [data-bp-object='1']").count(),1);
 await page.screenshot({path:out+"/pg-basics-hash.png"});
 await page.keyboard.press("ArrowDown");
 await auditBeginnerPlacement("pg",3);
 assert.equal(await page.locator(".step-count").textContent(),"4/4");
 assert.deepEqual(await page.locator(".bp-scene.present [data-bp-object]").evaluateAll(es=>es.map(e=>[Number(e.dataset.bpObject),Number(e.closest("[data-bp-pg]").dataset.bpPg)]).sort((a,b)=>a[0]-b[0])),[[1,3],[2,0],[3,2],[4,1]]);
 assert.equal(await page.locator(".bp-scene.present [data-pgx-filled=true]").count(),4);
 await page.screenshot({path:out+"/pg-basics-groups.png"});
 await page.keyboard.press("ArrowUp");
 assert.equal(await page.locator(".step-count").textContent(),"3/4");
 await page.keyboard.press("ArrowDown");
 await auditBeginnerPlacement("pg",3);
 await page.evaluate(()=>document.activeElement?.blur());
 await page.keyboard.press("ArrowDown");
 await page.waitForFunction(()=>Reveal.getCurrentSlide()?.id==="slide-three-copies-six-osds");
 assert.equal(await page.locator(".step-count").textContent(),"1/4");
 for(let n=1;n<=4;n++){
  if(n>1)await page.keyboard.press("ArrowDown");
  await page.waitForFunction(n=>window.cephActiveScene()?.querySelector("[data-cp-stage]")?.dataset.cpStage===String(n),n);
  const scene=page.locator(".cp4-scene.present"),stage=scene.locator(".cp4-stage");
  assert.equal(await scene.locator("[data-cp-osd]").count(),6);
  assert.equal(await scene.locator("[data-cp-host]").count(),3);
  assert.equal(await scene.locator(".cp4-progress .filled").count(),n);
  if(n===1){
    assert.equal(await stage.locator("[data-cp-source]").count(),3);
    await page.waitForFunction(()=>window.cephActiveScene()?.querySelector('[data-cp-packet]:not([hidden])')?.style.transform.includes("translate3d"));
    const p=scene.locator('[data-cp-packet]:not([hidden])').first(),before=await p.evaluate(e=>e.style.transform);
    await page.waitForTimeout(250);assert.notEqual(await p.evaluate(e=>e.style.transform),before);
    assert.equal(await stage.locator('[data-candidate=true]').count(),1);
    assert.equal(await stage.locator('.cp4-copy').count(),0);
    await page.waitForFunction(()=>window.cephActiveScene()?.querySelector('[data-cp-disk][data-docking="true"]'));
    const dock=await stage.evaluate(root=>{const p=root.querySelector('[data-cp-packet]:not([hidden])'),d=root.querySelector('[data-cp-disk][data-docking=true]'),line=root.querySelector('.cp4-routes>path[marker-end]');const a=p.getBoundingClientRect(),b=d.getBoundingClientRect();return {distance:Math.hypot(a.left+a.width/2-b.left-b.width/2,a.top+a.height/2-b.top-b.height/2),arrow:line?.getAttribute("marker-end"),stored:root.querySelectorAll('.cp4-copy').length}});
    assert.ok(["url(#cp4-scan-arrow)","url(#cp4-reject-arrow)"].includes(dock.arrow)&&dock.stored===0&&dock.distance<35,JSON.stringify(dock));
    await page.waitForFunction(()=>window.cephActiveScene()?.querySelector('[data-cp-osd][data-cp-shake=true]'));
    const rejected=await stage.evaluate(root=>{const osd=root.querySelector('[data-cp-osd][data-cp-shake=true]'),p=root.querySelector('[data-cp-packet]:not([hidden])');return {rejected:osd.dataset.cpRejected,animation:getComputedStyle(osd).animationName,packet:p.dataset.tone,stored:root.querySelectorAll('.cp4-copy').length,status:root.querySelector('[data-cp-status]').textContent}});
    assert.equal(rejected.rejected,"true");assert.equal(rejected.animation,"cp4-candidate-reject");assert.equal(rejected.packet,"red");assert.equal(rejected.stored,0);assert.match(rejected.status,/Not selected/);
    await page.waitForFunction(()=>{const root=window.cephActiveScene()?.querySelector('[data-cp-stage="1"]');return root?.querySelector('[data-cp-osd][data-cp-rejected=true][data-cp-shake=false]')&&root.querySelector('[data-cp-packet]:not([hidden])')});
    assert.equal(await stage.locator('.cp4-copy').count(),0);
    const sampled=await stage.evaluate(async root=>{let count=0,min=Infinity,collision=0;const start=performance.now();while(performance.now()-start<18000){await new Promise(requestAnimationFrame);const bounds=root.getBoundingClientRect(),labels=[...root.querySelectorAll('.cp4-osd-head,.cp4-host-heading,.cp4-host-state,.cp4-policy')].map(e=>e.getBoundingClientRect());for(const p of root.querySelectorAll('[data-cp-packet]:not([hidden])')){const b=p.getBoundingClientRect();count++;min=Math.min(min,b.left-bounds.left,bounds.right-b.right,b.top-bounds.top,bounds.bottom-b.bottom);if(labels.some(r=>b.left<r.right-1&&b.right>r.left+1&&b.top<r.bottom-1&&b.bottom>r.top+1))collision++}}return{count,min,collision}});
    assert.ok(sampled.count>0&&sampled.min>=-1&&sampled.collision===0,JSON.stringify(sampled));
   }
  if(n===2){
   await page.waitForFunction(()=>window.cephActiveScene()?.querySelector('[data-cp-disk][data-wrong-dock="true"]'));
   const docking=await stage.evaluate(root=>{const p=root.querySelector('[data-cp-packet]:not([hidden])'),d=root.querySelector('[data-cp-disk][data-wrong-dock=true]'),line=root.querySelector('.cp4-routes>path[marker-end]');const a=p.getBoundingClientRect(),b=d.getBoundingClientRect();return{arrow:line?.getAttribute("marker-end"),y:Math.abs(a.top+a.height/2-b.top-b.height/2)}});
   assert.equal(docking.arrow,"url(#cp4-wrong-arrow)");assert.ok(docking.y<20,JSON.stringify(docking));
   await page.waitForFunction(()=>window.cephActiveScene()?.querySelector('[data-cp-stage]')?.dataset.cpStored==="3");
   assert.equal(await stage.locator('[data-cp-host="1"] .cp4-copy').count(),3);
   assert.equal(await stage.locator('[data-cp-host="2"] .cp4-copy,[data-cp-host="3"] .cp4-copy').count(),0);
   const routes=await stage.evaluate(root=>[...root.querySelectorAll('[data-cp-route]')].filter(e=>Number(e.getAttribute("opacity"))>0).map(e=>({d:e.getAttribute("d"),marker:e.getAttribute("marker-end")})));
   assert.equal(routes.length,1);assert.equal(routes[0].marker,"url(#cp4-wrong-arrow)");
   await page.screenshot({path:out+"/three-copies-wrong-full.png"});
   await page.waitForFunction(()=>window.cephActiveScene()?.querySelector('[data-cp-stage]')?.dataset.cpPhase==="destroy");
   assert.equal(await stage.getAttribute("data-cp-accessible"),"0");assert.ok(await stage.locator("[data-cp-blast]").isVisible());
   await page.waitForFunction(()=>window.cephActiveScene()?.querySelector('[data-cp-stage]')?.dataset.cpPhase==="failed");
   assert.equal(await stage.getAttribute("data-cp-accessible"),"0");assert.equal(await stage.getAttribute("data-cp-stored"),"0");
   assert.equal(await stage.locator(".cp4-copy").count(),0);assert.ok(await stage.locator("[data-cp-ruin]").isVisible());assert.equal(await stage.locator(".cp4-source-tray").isVisible(),false);assert.equal(await stage.locator("[data-cp-packet]:not([hidden])").count(),0);
   assert.match(await stage.locator("[data-cp-ruin]").textContent(),/OBJECT A LOST/);
   await page.waitForTimeout(3000);assert.equal(await stage.getAttribute("data-cp-phase"),"failed","Destroyed worker must stay destroyed until navigation");
  }
  if(n===3){
   // During rewind there is exactly one active arrow, pointing to the matching copy's source slot.
   await page.waitForFunction(()=>window.cephActiveScene()?.querySelector('[data-cp-stage="3"] .cp4-routes>path[marker-end]'));
   const rewind=await stage.evaluate(root=>{
    const lines=[...root.querySelectorAll('[data-cp-route]')].filter(e=>Number(e.getAttribute("opacity"))>0);
    const line=lines[0],source=root.querySelector('[data-cp-source="'+line.dataset.cpRoute+'"]');
    const stageRect=root.getBoundingClientRect(),r=source.getBoundingClientRect(),end=line.getPointAtLength(line.getTotalLength());
    return {count:lines.length,arrow:line.getAttribute("marker-end"),dx:Math.abs(end.x-(r.left+r.width/2-stageRect.left)*740/stageRect.width),dy:Math.abs(end.y-((r.bottom-stageRect.top)*530/stageRect.height+2))};
   });
   assert.equal(rewind.count,1);assert.equal(rewind.arrow,"url(#cp4-rewind-arrow)");assert.ok(rewind.dx<2&&rewind.dy<2,JSON.stringify(rewind));
   await page.waitForFunction(()=>window.cephActiveScene()?.querySelector("[data-cp-stage]")?.dataset.cpPhase==="rule");
   assert.equal(await stage.locator('[data-host-tone="amber"]').count(),3);assert.equal(await stage.locator(".cp4-copy").count(),0);
   assert.equal(await stage.locator('[data-cp-route][marker-end]').count(),0);
  }
  if(n===4){
   // Verify each active route is singular and has the correct source/destination ports.
   for(let i=0;i<3;i++){
    await page.waitForFunction(i=>{const root=window.cephActiveScene()?.querySelector('[data-cp-stage="4"]');return root?.querySelector('[data-cp-route="'+i+'"][marker-end]')&&root?.querySelector('[data-cp-packet="'+i+'"]:not([hidden])')},i);
    const routeCheck=await stage.evaluate((root,i)=>{
     const lines=[...root.querySelectorAll('[data-cp-route]')].filter(e=>Number(e.getAttribute("opacity"))>0),p=lines[0],r=root.getBoundingClientRect();
     const native=(x,y)=>[(x-r.left)*740/r.width,(y-r.top)*530/r.height];
     const src=root.querySelector(i===0?'[data-cp-source="0"]':'[data-cp-osd="0"]').getBoundingClientRect(),dst=root.querySelector('[data-cp-osd="'+[0,2,4][i]+'"]').getBoundingClientRect(),disk=root.querySelector('[data-cp-disk="'+[0,2,4][i]+'"]').getBoundingClientRect();
     const expectedStart=i===0?native(src.left+src.width/2,src.bottom):native(src.right,root.querySelector('[data-cp-disk="0"]').getBoundingClientRect().top+root.querySelector('[data-cp-disk="0"]').getBoundingClientRect().height/2);
     const expectedEnd=native(i===0?disk.left:dst.left,disk.top+disk.height/2);
     const a=p.getPointAtLength(0),b=p.getPointAtLength(p.getTotalLength());
     return{count:lines.length,id:Number(p.dataset.cpRoute),marker:p.getAttribute("marker-end"),startError:Math.hypot(a.x-expectedStart[0],a.y-expectedStart[1]),endError:Math.hypot(b.x-expectedEnd[0],b.y-expectedEnd[1])};
    },i);
    assert.equal(routeCheck.count,1);assert.equal(routeCheck.id,i);assert.equal(routeCheck.marker,i===0?"url(#cp4-primary-arrow)":"url(#cp4-replica-arrow)");assert.ok(routeCheck.startError<4&&routeCheck.endError<4,JSON.stringify(routeCheck));
   }
   await page.waitForFunction(()=>window.cephActiveScene()?.querySelector("[data-cp-stage]")?.dataset.cpPhase==="survive");
   assert.equal(await stage.locator('[data-cp-route][marker-end]').count(),0);assert.equal(await stage.getAttribute("data-cp-accessible"),"2");assert.deepEqual(await stage.locator('[data-cp-osd] .cp4-copy').evaluateAll(es=>es.map(e=>Number(e.closest("[data-cp-osd]").dataset.cpOsd))),[0,2,4]);assert.equal(await stage.locator('[data-host-tone="green"] .cp4-copy').count(),2);}
  const fit=await scene.evaluate(el=>{const s=el.querySelector(".cp4-stage").getBoundingClientRect(),r=el.querySelector(".cp4-editorial").getBoundingClientRect(),m=el.querySelector("main").getBoundingClientRect();return s.right<=r.left+1&&r.right<=m.right+1&&r.bottom<=m.bottom+1&&[...el.querySelectorAll(".cp4-host,.cp4-osd")].every(e=>{const b=e.getBoundingClientRect();return b.left>=s.left-1&&b.right<=s.right+1&&b.top>=s.top-1&&b.bottom<=s.bottom+1})});assert.ok(fit,"CRUSH split layout "+n);
  await page.screenshot({path:out+"/three-copies-scene-"+n+".png"});
 }
 await page.keyboard.press("ArrowUp");assert.equal(await page.locator(".step-count").textContent(),"3/4");
 await page.keyboard.press("ArrowDown");await page.keyboard.press("ArrowDown");
 await page.waitForFunction(()=>Reveal.getCurrentSlide()?.id==="slide-crush-mystery-box");
 {
 await page.waitForFunction(()=>window.cephActiveScene()?.id==="crush-mystery-unknown");
 assert.equal(await page.locator(".step-count").textContent(),"1/4");
 const mysteryUnknown=page.locator(".mb-scene.present");
 assert.match(await mysteryUnknown.locator(".ceph-footer-sentence").textContent(),/do not know their physical locations/);
 assert.equal(await mysteryUnknown.locator(".mb-clue.mb-locked").count(),3);
 assert.equal(await mysteryUnknown.locator(".mb-osd").count(),6);
 await page.waitForFunction(()=>getComputedStyle(window.cephActiveScene().querySelector(".mb-osd")).animationIterationCount==="infinite");
 await page.waitForTimeout(6500);
 assert.equal(await page.locator(".step-count").textContent(),"1/4","No automatic reveal");
 assert.equal(await mysteryUnknown.locator(".mb-puzzle-question").isVisible(),true);
 assert.equal(await mysteryUnknown.locator(".mb-panel-head").isVisible(),false);
 const firstGuess=await mysteryUnknown.locator(".mb-osd").evaluateAll(es=>es.map(e=>getComputedStyle(e).transform));
 await page.waitForFunction(before=>{const es=[...window.cephActiveScene().querySelectorAll(".mb-osd")];return es.some((e,i)=>getComputedStyle(e).transform!==before[i])},firstGuess);
 await page.screenshot({path:out+"/crush-topology-unknown.png"});
 }
 for(let clue=1;clue<=3;clue++){
  await page.keyboard.press("ArrowDown");
  await page.waitForFunction(n=>window.cephActiveScene()?.querySelector("[data-mb-stage]")?.dataset.mbStage===String(n),clue);
  const scene=page.locator(".mb-scene.present"),stage=scene.locator(".mb-stage");
  assert.equal(await scene.locator(".mb-clue.mb-unlocked").count(),clue-1);
  assert.equal(await scene.locator(".mb-clue.mb-current").count(),1);
  if(clue===1){
   await page.waitForFunction(()=>window.cephActiveScene()?.querySelector('[data-mb-resolving="true"]'));
   await page.waitForFunction(()=>{const root=window.cephActiveScene()?.querySelector('[data-mb-mode="known"]');return root&&[...root.querySelectorAll(".mb-reveal .mb-osd")].every(e=>{const t=getComputedStyle(e).transform,m=t==="none"?new DOMMatrixReadOnly():new DOMMatrixReadOnly(t);return Math.abs(m.m41)<.1&&Math.abs(m.m42)<.1&&Math.abs(m.m11-1)<.01})});
   assert.match(await scene.locator(".ceph-footer-sentence").textContent(),/which worker contains each OSD/);
   assert.deepEqual(await stage.locator(".mb-host").evaluateAll(es=>es.map(e=>[...e.querySelectorAll("[data-mb-osd]")].map(o=>Number(o.dataset.mbOsd)))),[[0,1],[2,3],[4,5]]);
  }
  if(clue>1){
   await page.waitForFunction(()=>window.cephActiveScene()?.querySelector(".mb-return-panel"));
   const returning=await stage.evaluate(root=>{const out=root.querySelector(".mb-return-panel"),incoming=root.querySelector(".mb-reveal");return {name:out.querySelector("h3").textContent,animation:getComputedStyle(out).animationName,enter:getComputedStyle(incoming).animationName,hidden:out.getAttribute("aria-hidden"),width:out.getBoundingClientRect().width,position:getComputedStyle(out).position,top:out.offsetTop,incomingTop:incoming.offsetTop}});
   assert.equal(returning.name,clue===2?"Topology":"Weights");assert.equal(returning.animation,"mb-window-return");assert.equal(returning.enter,"mb-window-emerge");assert.equal(returning.hidden,"true");assert.equal(returning.position,"absolute");assert.equal(returning.top,returning.incomingTop,"Returning window begins in the same grid row");
   await page.waitForFunction(w=>{const el=window.cephActiveScene()?.querySelector(".mb-return-panel");return el&&el.getBoundingClientRect().width<w*.7},returning.width);
   await page.waitForFunction(()=>!window.cephActiveScene()?.querySelector(".mb-return-panel"));
  }
  await page.waitForFunction(()=>{const root=window.cephActiveScene(),p=root?.querySelector(".mb-reveal");return p&&Number(getComputedStyle(p).opacity)>.98&&(!root.querySelector("[data-mb-exchange]")||Math.abs(p.getBoundingClientRect().width/root.querySelector(".mb-stage").getBoundingClientRect().width-850/1184)<.005)});
  await page.waitForTimeout(2000);
  const issues=await stage.evaluate(root=>{const bounds=root.getBoundingClientRect(),issues=[];for(const e of root.querySelectorAll(".mb-left,.mb-panel,.mb-clue,.mb-host,.mb-osd,.mb-weight-card,.mb-detail,.mb-rule-banner")){const b=e.getBoundingClientRect();if(b.left<bounds.left-1||b.right>bounds.right+1||b.top<bounds.top-1||b.bottom>bounds.bottom+1||e.scrollHeight>e.clientHeight+3||e.scrollWidth>e.clientWidth+3)issues.push(e.className+":"+e.textContent)}return issues});
  assert.deepEqual(issues,[],"Mystery box layout fits");
  if(clue===1)assert.equal(await stage.locator("[data-mb-osd]").count(),6);
  if(clue===2){assert.equal(await stage.locator(".mb-weight-card").count(),2);assert.equal(await stage.locator(".mb-weight-dot-on").count(),9)}
  if(clue===3){assert.equal(await stage.locator(".mb-picked").count(),3);assert.equal(await stage.locator(".mb-host:has(.mb-picked)").count(),3)}
  await page.screenshot({path:out+"/crush-mystery-clue-"+clue+".png"});
 }
 await page.keyboard.press("ArrowUp");assert.equal(await page.locator(".step-count").textContent(),"3/4");
 await page.waitForFunction(()=>!window.cephActiveScene()?.querySelector(".mb-return-panel"));
 await page.waitForTimeout(1400);
 await page.keyboard.press("ArrowUp");assert.equal(await page.locator(".step-count").textContent(),"2/4");
 await page.waitForFunction(()=>!window.cephActiveScene()?.querySelector(".mb-return-panel"));
 await page.waitForTimeout(1400);
 await page.keyboard.press("ArrowUp");assert.equal(await page.locator(".step-count").textContent(),"1/4");
 await page.waitForFunction(()=>window.cephActiveScene()?.querySelector('[data-mb-mode="unknown"] .mb-osd')&&getComputedStyle(window.cephActiveScene().querySelector('[data-mb-mode="unknown"] .mb-osd')).animationIterationCount==="infinite");
 assert.match(await page.locator(".mb-scene.present .ceph-footer-sentence").textContent(),/do not know their physical locations/);
 await page.keyboard.press("ArrowDown");await page.keyboard.press("ArrowDown");await page.keyboard.press("ArrowDown");await page.keyboard.press("ArrowDown");
 await page.waitForFunction(()=>Reveal.getCurrentSlide()?.id==="slide-crush-map");
 assert.equal(await page.locator(".mb-return-panel").count(),0,"No orphaned clue window after navigation");
 assert.equal(await page.locator(".step-count").textContent(),"1/3");
 assert.equal(await page.locator(".bp-scene.present [data-cm-leaf]").count(),6);
 const mapFit=await page.locator("#slide-crush-map-step-1 .cm-clear-map").evaluate(root=>{
 const inside=(a,b)=>a.left>=b.left-1&&a.right<=b.right+1&&a.top>=b.top-1&&a.bottom<=b.bottom+1;
 const hosts=[...root.querySelectorAll(".cm-clear-worker")],ids=hosts.map(h=>[...h.querySelectorAll("[data-cm-leaf]")].map(e=>Number(e.dataset.cmLeaf)));
 const issues=[];for(const h of hosts){const b=h.getBoundingClientRect();for(const e of h.querySelectorAll(".cm-clear-osd")){const a=e.getBoundingClientRect();if(!inside(a,b))issues.push("OSD outside host");for(const label of e.querySelectorAll("b,small,.cm-clear-weight")){const r=document.createRange();r.selectNodeContents(label);if(!inside(r.getBoundingClientRect(),a))issues.push("Label outside OSD: "+label.textContent)}}}
 const map=root.getBoundingClientRect();for(const el of root.querySelectorAll(".cm-clear-root,.cm-clear-worker,.cm-clear-rule"))if(!inside(el.getBoundingClientRect(),map))issues.push("Map overflow");
 return{ids,issues};
 });
 assert.deepEqual(mapFit,{ids:[[2,3],[4,5],[6,7]],issues:[]});
 assert.equal(await page.locator("#slide-crush-map-step-1 .cm-clear-weight").count(),6);
 await page.screenshot({path:out+"/crush-map-blueprint.png"});
 await page.keyboard.press("ArrowDown");
 assert.equal(await page.locator(".step-count").textContent(),"2/3");
 await page.waitForFunction(()=>window.cephActiveScene()?.querySelector("[data-cm-mode=funnel]")?.dataset.cmCount==="3");
 const placement=page.locator("#slide-crush-map-step-2 [data-cm-mode=funnel]");
 assert.equal(await placement.locator("[data-cm-choice-osd]").count(),6);
 assert.deepEqual(await placement.locator("[data-cm-choice-osd][data-active=true]").evaluateAll(es=>es.map(e=>Number(e.dataset.cmChoiceOsd))),[2,4,6]);
 assert.equal(await placement.locator("[data-cm-choice-osd][data-skipped=true]").count(),3);
 assert.equal(await placement.locator("[data-cm-output]").textContent(),"[ 2, 4, 6 ]");
 await page.waitForTimeout(2100);assert.equal(await placement.getAttribute("data-cm-count"),"3","selection remains visible rather than resetting");
 const placementFit=await placement.evaluate(root=>{const a=root.getBoundingClientRect();return [...root.querySelectorAll(".cm-select-input,.cm-select-worker,.cm-select-osd,.cm-select-result")].every(e=>{const b=e.getBoundingClientRect();return b.left>=a.left-1&&b.right<=a.right+1&&b.top>=a.top-1&&b.bottom<=a.bottom+1})});assert.ok(placementFit,"placement cards stay within stage");
 await page.screenshot({path:out+"/crush-map-funnel.png"});
 await page.keyboard.press("ArrowDown");
 await page.waitForFunction(()=>window.cephActiveScene()?.querySelector("[data-cm-tree]")?.dataset.cmProgress==="1");
 assert.deepEqual(await page.locator(".bp-scene.present [data-cm-leaf][data-selected=true]").evaluateAll(es=>es.map(e=>Number(e.dataset.cmLeaf))),[2,4,6]);
 await page.screenshot({path:out+"/crush-map-tree.png"});
 await page.keyboard.press("ArrowUp");
 assert.equal(await page.locator(".step-count").textContent(),"2/3");
 await page.waitForFunction(()=>window.cephActiveScene()?.querySelector("[data-cm-reverse]")?.hidden===true);
 await page.keyboard.press("ArrowDown");
 assert.equal(await page.locator(".step-count").textContent(),"3/3");
 assert.notEqual(await page.locator("#slide-crush-map-step-4").getAttribute("hidden"),null);
 await page.keyboard.press("ArrowDown");
 await page.waitForFunction(()=>Reveal.getCurrentSlide()?.id==="slide-crush-basics");

 const auditCrushCardFit=async()=>{
  const issues=await page.evaluate(()=>{const root=window.cephActiveScene(),engine=root.querySelector(".cr-engine"),e=engine.getBoundingClientRect(),scale=e.width/engine.offsetWidth,errors=[];
   const within=(a,b,pad=0)=>a.left>=b.left+pad-1&&a.right<=b.right-pad+1&&a.top>=b.top+pad-1&&a.bottom<=b.bottom-pad+1;
   for(const node of root.querySelectorAll(".cr-output")){if(!within(node.getBoundingClientRect(),e,8*scale))errors.push("Choice not inset");}
   for(const node of root.querySelectorAll(".cr-top .bp-box,.cr-output,.cr-osd,.cr-pair .bp-disk")){const b=node.getBoundingClientRect();for(const t of node.querySelectorAll("b,small,strong,.cr-kicker,.cr-output span")){const r=document.createRange();r.selectNodeContents(t);if(!within(r.getBoundingClientRect(),b,2*scale))errors.push("Text outside card: "+t.textContent);}}
   const h=root.querySelector(".cr-engine-head").getBoundingClientRect(),row=root.querySelector(".cr-output-row").getBoundingClientRect();if(h.bottom+5*scale>row.top+1)errors.push("Header and choices overlap");return errors;});
  assert.deepEqual(issues,[],"CRUSH cards must contain their labels and inset choice boxes");
 };
 await auditBeginnerPlacement("crush",1);
 await auditCrushCardFit();
 assert.equal(await page.locator(".bp-scene.present [data-bp-osd]").count(),6);
 assert.equal(await page.locator(".bp-scene.present [data-bp-role='candidate']").count(),6);
 await step(2);
 await page.waitForFunction(()=>{const e=window.cephActiveScene().querySelector("[data-bp-result]");return Number(getComputedStyle(e).opacity)>.98});
 await page.waitForFunction(()=>window.cephActiveScene()?.querySelector("[data-crush-simple]")?.dataset.csCount==="3");
 await auditBeginnerPlacement("crush",2);
 await auditCrushCardFit();
 assert.deepEqual(await page.locator(".bp-scene.present [data-cs-result-slot]").allTextContents(),["0","2","4"]);
 assert.equal(await page.locator(".bp-scene.present [data-cs-osd]").count(),6);
 assert.equal(await page.locator(".bp-scene.present [data-skipped=true]").count(),3);
 const choiceLines=await page.locator(".bp-scene.present [data-crush-simple]").evaluate(root=>{
  const issues=[],paths=[...root.querySelectorAll("[data-cs-route]")],textNodes=[...root.querySelectorAll(".bp-worker-head b,.bp-worker-head small,.cr-host-status,.cr-osd b,.cr-osd small")].map(e=>{const r=document.createRange();r.selectNodeContents(e);return r.getBoundingClientRect()});
  for(const path of paths){const n=path.dataset.csRoute,source=root.querySelector('[data-cs-output="'+n+'"]').getBoundingClientRect(),target=root.querySelector('[data-cs-osd="'+n+'"]').getBoundingClientRect(),m=path.getScreenCTM(),length=path.getTotalLength();if(!m||length<=0){issues.push("Missing route "+n);continue}const a=path.getPointAtLength(0).matrixTransform(m),b=path.getPointAtLength(length).matrixTransform(m);if(Math.abs(a.x-(source.left+source.width/2))>2||Math.abs(a.y-source.bottom)>2||Math.abs(b.x-target.right)>2||Math.abs(b.y-(target.top+target.height/2))>2)issues.push("Wrong endpoints "+n);if(path.getAttribute("stroke-dashoffset")!=="0"||path.getAttribute("opacity")!=="1")issues.push("Incomplete route "+n);
   for(let i=2;i<length-2;i+=2){const p=path.getPointAtLength(i).matrixTransform(m);if(textNodes.some(r=>p.x>r.left+1&&p.x<r.right-1&&p.y>r.top+1&&p.y<r.bottom-1))issues.push("Route crosses text "+n)}
  }return {count:paths.length,issues:[...new Set(issues)]}
 });
 assert.deepEqual(choiceLines,{count:3,issues:[]},"Placement connectors must stay visible and hit correct OSDs without crossing labels");
 assert.deepEqual(await page.locator(".bp-scene.present [data-bp-role='selected']").evaluateAll(es=>es.map(e=>Number(e.dataset.bpOsd))),[0,2,4]);
 assert.equal(await page.locator(".bp-scene.present [data-bp-worker]:has([data-bp-role='selected'])").count(),3);
 await page.screenshot({path:out+"/crush-basics-selection.png"});
 await step(3);
 await page.waitForFunction(()=>{const e=window.cephActiveScene().querySelector("[data-bp-result]");return Number(getComputedStyle(e).opacity)>.98});
 await auditBeginnerPlacement("crush",3);
 await auditCrushCardFit();
 assert.equal(await page.locator(".bp-scene.present [data-bp-role='primary']").getAttribute("data-bp-osd"),"0");
 assert.deepEqual(await page.locator(".bp-scene.present [data-bp-role='replica']").evaluateAll(es=>es.map(e=>Number(e.dataset.bpOsd))),[2,4]);
 await page.waitForFunction(()=>[...window.cephActiveScene().querySelectorAll("[data-cs-route]")].every(e=>e.getAttribute("opacity")==="1"&&e.getAttribute("stroke-dashoffset")==="0"));
 assert.equal(await page.locator(".bp-scene.present [data-cs-route]").count(),3);
 assert.equal(await page.locator(".bp-scene.present .bp-disk").count(),6);
 assert.match(await page.locator(".bp-scene.present [data-bp-result]").textContent(),/\[0, 2, 4\]/);
 await page.screenshot({path:out+"/crush-basics-acting-set.png"});
 await page.evaluate(()=>document.activeElement?.blur());
 await page.keyboard.press("ArrowDown");
 await page.waitForFunction(()=>Reveal.getCurrentSlide()?.id==="slide-select-three-osds");
 await open("slide-ceph-architecture");
 await page.waitForFunction(()=>window.cephActiveScene()?.id==="ceph-client-step-2");
 assert.equal(await page.locator(".step-count").textContent(),"1/7");
 assert.equal(await page.evaluate(()=>window.setSlideStep(Reveal.getCurrentSlide(),1)),false,"Overview hidden by default");
 await open("ceph-client");
 await page.waitForFunction(()=>window.cephActiveScene()?.id==="ceph-client");
 assert.equal(await page.locator(".step-count").textContent(),"1/8");
 await page.screenshot({path:out+"/01-optional-overview.png"});
 await open("ceph-client-step-4");
 await page.waitForFunction(()=>window.cephActiveScene()?.id==="ceph-client-step-4");
 await step(5);
 const optionalClipped=await page.evaluate(()=>{const stage=window.cephActiveScene().querySelector(".px-stage"),b=stage.getBoundingClientRect();return [...stage.querySelectorAll(".px-card")].filter(e=>{const r=e.getBoundingClientRect();return r.left<b.left-1||r.right>b.right+1||r.top<b.top-1||r.bottom>b.bottom+1||e.scrollHeight>e.clientHeight+2}).map(e=>e.textContent)});
 assert.deepEqual(optionalClipped,[],"Clipped cards in concrete translation scene");
 await page.screenshot({path:out+"/05-translation.png"});
 await open("ceph-client-step-8",true);
 try{
   await page.waitForFunction(()=>Reveal.getCurrentSlide().dataset.step==="9",null,{timeout:3000});
 }catch(error){
   regressions.push("Optional recap deep link did not select step 9");console.error(regressions.at(-1));
   await page.screenshot({path:out+"/failure-recap-deep-link.png"});
 }
 await step(9);
 await page.screenshot({path:out+"/09-optional-recap.png"});
 await open("ceph-placement-bridge");
 assert.equal(await page.evaluate(()=>Reveal.getCurrentSlide().id),"slide-select-three-osds");
 for(const n of [1,2,3,4,5]){
  await step(n);
  const state=await page.evaluate(()=>{
   const root=Reveal.getCurrentSlide(),p=window.cephActiveScene(),stage=p.querySelector(".bridge-wide-stage,.object-camera-viewport"),panel=p.querySelector(".bridge-wide-footer,.object-camera-narrative"),canvas=p.querySelector("main"),a=stage.getBoundingClientRect(),b=panel.getBoundingClientRect(),c=canvas.getBoundingClientRect();
   const slots=[...stage.querySelectorAll("[data-bridge-slot]")].map(e=>[...e.querySelectorAll("text")].map(t=>t.textContent));
   return {id:p.id,step:root.dataset.step,slots,workers:stage.querySelectorAll("[data-worker]").length,copies:stage.querySelectorAll('[data-bridge-copy][opacity="1"]').length,fit:(stage.matches(".bridge-wide-stage")?a.bottom<=b.top+1:a.right<=b.left+1)&&a.bottom<=c.bottom+1&&b.bottom<=c.bottom+1&&a.right<=c.right+1&&b.right<=c.right+1,visible:!p.hidden,width:stage.offsetWidth,height:stage.offsetHeight,caption:p.querySelector(".bridge-wide-footer,.object-camera-phase")?.textContent,visual:stage.textContent};
  });
  assert.equal(state.id,n===4?"ceph-placement-bridge-pg7":"ceph-placement-bridge-step-"+(n===5?4:n));assert.equal(state.step,String(n));assert.equal(state.workers,n===2?0:3);assert.equal(state.copies,0);assert.ok(state.visible&&state.fit&&state.width===([3,4].includes(n)?1184:690)&&state.height===(n===1?520:n===3?430:n===4?464:540)&&state.caption);
  assert.deepEqual(state.slots.map(x=>x[0]),n<=3?[]:["osd.2","osd.4","osd.6"]);
  if(n===1){
   assert.match(state.visual,/Pool rule: keep 3 copies/);
   await page.waitForFunction(()=>document.querySelector('[data-protect-packet="input"]:not([hidden])')?.style.transform.includes("translate3d("));
   await page.waitForFunction(()=>document.querySelectorAll('[data-protect-packet]:not([hidden])').length===3);
   await page.waitForFunction(()=>document.querySelector('[data-protect-stage]').dataset.protectPhase==="placed");
   assert.equal(await page.locator('[data-protect-worker][data-stored="true"]').count(),3);
   await page.screenshot({path:out+"/protection-three-copies.png"});
   await page.waitForFunction(()=>document.querySelector('[data-protect-stage]').dataset.protectPhase==="outage");
   assert.equal(await page.locator('[data-protect-worker][data-offline="true"]').getAttribute("data-worker"),"2");
   assert.equal(await page.locator('[data-protect-worker][data-surviving="true"]').count(),2);
   assert.match(await page.locator("#protect-status-pill").textContent(),/2 \/ 3 copies surviving/);
   await page.screenshot({path:out+"/protection-worker-outage.png"});
  }
  if(n===2)assert.equal(await page.locator('[data-protect-packet]:not([hidden])').count(),0);
  if(n===2){assert.match(state.visual,/PG 7/);assert.match(state.visual,/PG 8/)}
  if(n===3||n===4){
   const pg=page.locator(n===3?"#ceph-placement-bridge-step-3":"#ceph-placement-bridge-pg7");
   assert.match(state.visual,/PG 7/);assert.match(state.visual,/PG 8/);assert.match(state.visual,/PG 9/);assert.match(state.visual,/Object A/);assert.match(state.visual,/Object B/);
   assert.equal(await pg.locator("[data-bridge-pg]").count(),3);assert.equal(await pg.locator("[data-bridge-osd]").count(),6);
   const memberships=await pg.evaluate(root=>[...root.querySelectorAll("[data-bridge-osd]")].map(o=>[Number(o.dataset.bridgeOsd),[...o.querySelectorAll("[data-bridge-membership]")].map(t=>Number(t.dataset.bridgeMembership))]));
   assert.deepEqual(memberships,[[2,[7,9]],[3,[8]],[4,[7,8]],[5,[9]],[6,[7]],[7,[8,9]]]);
   assert.equal(await pg.locator("[data-pg-focus]").count(),n===4?1:0);
   assert.equal(await pg.locator("[data-bridge-choice-line]").count(),n===4?3:0);
   if(n===3){
    await page.waitForFunction(()=>document.querySelector("#ceph-placement-bridge-step-3 [data-sh-phase='pg7'] [data-sh-packet]:not([hidden])"));
    await page.waitForFunction(()=>document.querySelectorAll("#ceph-placement-bridge-step-3 [data-bridge-membership][data-arrived=true]").length===3);
    await page.waitForFunction(()=>document.querySelectorAll("#ceph-placement-bridge-step-3 [data-bridge-membership][data-arrived=true]").length===6);
    await page.waitForFunction(()=>document.querySelectorAll("#ceph-placement-bridge-step-3 [data-sh-highlight=true]").length===3);
    assert.deepEqual(await pg.locator("[data-sh-highlight=true]").evaluateAll(es=>es.map(e=>Number(e.dataset.bridgeOsd))),[2,4,7]);
    assert.equal(await pg.locator("[data-bridge-membership][data-arrived=true]").count(),9);
    await page.screenshot({path:out+"/shared-pg-final.png"});
   }
   if(n===4){
    assert.match(state.visual,/PG 7 → \[2, 4, 6\]/);
    await page.waitForFunction(()=>[...document.querySelectorAll("#ceph-placement-bridge-pg7 [data-bridge-choice-line]")].every(e=>parseFloat(getComputedStyle(e).strokeDashoffset)===0));
    const routes=await pg.evaluate(root=>[...root.querySelectorAll("[data-bridge-choice-line]")].map((p,i)=>{
     const start=p.getPointAtLength(0),end=p.getPointAtLength(p.getTotalLength());
     const targetBox=root.querySelector('[data-bridge-osd="'+p.dataset.bridgeChoiceLine+'"] > rect').getBBox(),crush=root.querySelector("[data-bridge-crush] rect").getBBox();
     const labels=[...root.querySelectorAll("svg text")].map(t=>t.getBBox());let collisions=0;
     for(let d=0;d<p.getTotalLength();d+=2){const z=p.getPointAtLength(d);if(labels.some(b=>z.x>b.x-2&&z.x<b.x+b.width+2&&z.y>b.y-2&&z.y<b.y+b.height+2))collisions++}
     return {osd:p.dataset.bridgeChoiceLine,source:start.y===crush.y+crush.height&&start.x>=crush.x&&start.x<=crush.x+crush.width,target:end.y===targetBox.y-5&&end.x>targetBox.x&&end.x<targetBox.x+targetBox.width,collisions};
    }));
    assert.deepEqual(routes.map(r=>r.osd),["2","4","6"]);assert.ok(routes.every(r=>r.source&&r.target&&r.collisions===0),JSON.stringify(routes));
   }
  }
  if(n===5)assert.deepEqual(state.slots.map(x=>x[1]),["1st · Primary","2nd · Replica","3rd · Replica"]);
  await page.screenshot({path:out+"/placement-bridge-"+n+".png"});
 }
 await page.evaluate(()=>document.activeElement?.blur());
 await page.keyboard.press("ArrowUp");assert.equal(await page.evaluate(()=>Reveal.getCurrentSlide().dataset.step),"4");
 await page.keyboard.press("ArrowDown");assert.equal(await page.evaluate(()=>Reveal.getCurrentSlide().dataset.step),"5");
 await page.keyboard.press("ArrowDown");
 await page.waitForFunction(()=>Reveal.getCurrentSlide()?.id==="slide-acting-set-246");
 await open("slide-acting-set-246");assert.equal(await page.evaluate(()=>Reveal.getCurrentSlide().id),"slide-acting-set-246");
 async function auditActingSplit(){
  const issues=await page.locator("#slide-acting-set-246").evaluate(root=>{
   const world=root.querySelector("#cameraWorld"),stage=root.querySelector(".object-camera-viewport"),footer=root.querySelector(".object-camera-narrative"),canvas=root.querySelector(".object-camera-page"),svg=world.querySelector("svg");
   const b=e=>e.getBoundingClientRect(),s=b(stage),f=b(footer),p=b(canvas),issues=[];
   const outside=(a,c)=>a.left<c.left-1||a.right>c.right+1||a.top<c.top-1||a.bottom>c.bottom+1;
   const overlap=(a,c)=>Math.min(a.right,c.right)-Math.max(a.left,c.left)>1&&Math.min(a.bottom,c.bottom)-Math.max(a.top,c.top)>1;
   if(world.offsetWidth!==690||world.offsetHeight!==540||svg.viewBox.baseVal.width!==690||svg.viewBox.baseVal.height!==540||footer.offsetWidth!==450||footer.offsetHeight!==540)issues.push("Wrong native split geometry");
   if(s.right>f.left+1||Math.abs(s.top-f.top)>1||outside(f,p)||outside(s,p))issues.push("Architecture or right narrative outside canvas / overlaps");
   const members=[...svg.querySelectorAll("[data-acting-member]")].map(e=>Number(e.dataset.actingMember));
   if(JSON.stringify(members)!=="[2,4,6]"||svg.querySelector("[data-context-osd]")||svg.textContent.includes("MySQL Pod"))issues.push("Incorrect acting-set topology");
   for(const [a,b] of [["[data-acting-copies]","[data-acting-copy-mirror]"],["[data-acting-ack]","[data-acting-ack-mirror]"]]){
    const x=root.querySelector(a),y=root.querySelector(b);if(!x||!y||x.textContent!==y.textContent||x.dataset.confirmed!==y.dataset.confirmed)issues.push("Unsynchronized status "+a);
   }
   for(const e of footer.querySelectorAll(".object-camera-eyebrow,h3,p,.object-camera-set,.acting-editorial-status,.acting-editorial-status span,.object-camera-phase,.object-camera-progress")){
    const r=document.createRange();r.selectNodeContents(e);
    if(outside(b(e),f)||outside(r.getBoundingClientRect(),f))issues.push("Footer overflow: "+e.textContent);
   }
   const labels=[...svg.querySelectorAll("text")].filter(e=>!e.closest('[data-copy][opacity="0"]')).map(e=>({label:e.textContent,rect:b(e)}));
   for(let i=0;i<labels.length;i++){
    const t=labels[i];if(outside(t.rect,s))issues.push("SVG label clipped: "+t.label);
    for(const o of labels.slice(i+1))if(overlap(t.rect,o.rect))issues.push("SVG text collision: "+t.label+" / "+o.label);
   }
   for(const path of svg.querySelectorAll('[data-route][data-on="true"] path.acting-route')){
    const m=path.getScreenCTM(),length=path.getTotalLength();if(!m||length<=0){issues.push("Missing active route");continue}
    const hit=new Set();for(let d=0;d<=length;d+=2){const pt=path.getPointAtLength(d).matrixTransform(m);for(const t of labels)if(pt.x>t.rect.left+1&&pt.x<t.rect.right-1&&pt.y>t.rect.top+1&&pt.y<t.rect.bottom-1)hit.add(t.label)}
    for(const l of hit)issues.push("Route "+path.parentElement.dataset.route+" crosses "+l);
   }
   return issues;
  });
  assert.deepEqual(issues,[],"Split acting-set layout");
 }
 await auditActingSplit();
 await page.screenshot({path:out+"/acting-step-1.png"});
 for(let n=2;n<=5;n++){
  await step(n);
  await page.waitForFunction(()=>[...document.querySelectorAll('#cameraWorld [data-act-packet]:not([hidden])')].some(e=>e.style.transform.includes("translate3d(")));
  await auditActingSplit();
  if(n<5)await page.waitForFunction(n=>document.querySelector("[data-acting-copies]")?.textContent.includes(String(n-1)+" / 3"),n);
  else await page.waitForFunction(()=>document.querySelector("[data-acting-ack]")?.textContent.includes("Confirmed"));
  await auditActingSplit();
  assert.equal(await page.locator("#client-copies-badge").getAttribute("data-confirmed"),String(n>=4));
  assert.equal(await page.locator("#client-ack-badge").getAttribute("data-confirmed"),String(n===5));
  await page.screenshot({path:out+"/acting-step-"+n+".png"});
 }
 if(process.env.CEPH_LONG_TEST==="1"){await page.waitForTimeout(41000);assert.ok((await visiblePacket()).length,"Acting-set packets stopped after 40 seconds")}
 // Eight-stop split-layout write trip, one persistent architecture world.
 await open("slide-complete-write-trip");assert.equal(await page.evaluate(()=>Reveal.getCurrentSlide().id),"slide-ceph-write-trip");
 assert.equal(await page.locator("#slide-ceph-write-trip > [data-local-scene]").count(),8);
 assert.equal(await page.locator("#trip-camera-world").count(),1);
 for(let n=1;n<=8;n++){
  await step(n);
  const scene=page.locator(n===3?"#ceph-write-trip-map":"#ceph-write-trip-"+(n>=4?n-1:n)),stage=scene.locator("[data-trip-stage]"),world=scene.locator("#trip-camera-world");
  assert.equal(await scene.locator(".trip-station").count(),0);assert.equal(await scene.locator(".uj-progress .filled").count(),n);
  assert.equal(await scene.locator(".uj-title-step").textContent(),["Enter RBD","Make Object 1","Get cluster map","Select PG 4","CRUSH placement","Primary write","Parallel replication","Return ACKs"][n-1]);
  const titleFit=await scene.locator(".uj-title-row").evaluate(e=>{const a=e.getBoundingClientRect(),h=e.querySelector("h2").getBoundingClientRect(),s=e.querySelector(".uj-title-step").getBoundingClientRect();return h.right<=s.left+1&&s.right<=a.right+1&&s.bottom<=a.bottom+1});assert.ok(titleFit,"Trip title and current step must fit on one line");
  assert.equal(await stage.evaluate(e=>e.offsetWidth),740);assert.equal(await stage.evaluate(e=>e.offsetHeight),558);
  assert.equal(await scene.locator(".trip-footer").count(),0);
  if(n===3){await page.waitForFunction(()=>document.querySelector("#trip-camera-world [data-uj-route=mapReq]").getAttribute("opacity")==="1");assert.equal(await world.locator('[data-uj-route="mapResp"][opacity="1"]').count(),0);assert.equal(await world.locator('[data-uj-lens]:not([hidden])').count(),0);}
  if(n===1){await page.waitForFunction(()=>document.querySelector("#trip-camera-world")?.dataset.ujSubmitted==="false");assert.equal(await world.locator('[data-uj-route="enter"][opacity="1"]').count(),0);assert.equal(await world.locator("[data-uj-held]").textContent(),"Waiting for write");await scene.locator("[data-uj-submit]").click();assert.equal(await scene.locator("[data-uj-submit]").isDisabled(),true);await page.waitForFunction(()=>document.querySelector("#trip-camera-world")?.dataset.ujSubmitted==="true");}
  if(n===2||n===4||n===5){await page.waitForFunction(()=>{const e=document.querySelector("#trip-camera-world [data-uj-deep]");return !e.hidden&&e.dataset.cinema==="inside"});assert.equal(await world.locator("[data-uj-deep]").evaluate(e=>e.offsetWidth),660);assert.equal(await world.locator("[data-uj-deep]").evaluate(e=>e.offsetHeight),280);await page.waitForTimeout(4600);assert.equal(await world.locator("[data-uj-deep]").isVisible(),true);assert.equal(await world.locator("[data-uj-deep]").getAttribute("data-cinema"),"inside");await page.screenshot({path:out+"/write-trip-deep-"+n+".png"})}
  await page.waitForFunction(n=>document.querySelector("#trip-camera-world")?.dataset.ujStep===String(n)&&document.querySelector("#trip-camera-world")?.dataset.ujComplete==="true",n);
  assert.equal(await world.locator(".trip-worker").count(),3);
  assert.equal(await world.locator("[data-uj-lens]:not([hidden])").count(),0);
  assert.equal(await world.locator("[data-uj-deep]").getAttribute("data-cinema"),[2,4,5].includes(n)?"inside":"wide");
  assert.equal(await world.locator("[data-uj-cache]").getAttribute("data-good"),String(n>=3));
  if(n===3){assert.equal(await world.locator('[data-uj-map-label][opacity="1"]').count(),2);assert.equal(await world.locator('[data-uj-lens]:not([hidden])').count(),0);assert.equal(await world.locator('[data-uj-route="mapReq"][opacity="1"],[data-uj-route="mapResp"][opacity="1"]').count(),2);assert.equal(await world.locator('[data-trip-copy][data-stored=true]').count(),0);assert.equal(await world.locator('[data-uj-node][data-selected=true]').count(),0);}
  else assert.equal(await world.locator('[data-uj-route="mapReq"][opacity="1"],[data-uj-route="mapResp"][opacity="1"]').count(),0);assert.equal(await world.locator(".uj-replica-info").count(),0);
  assert.equal(await world.locator('[data-uj-calc][data-done=true]').count(),n===1?0:n<=3?1:n===4?2:3);
  assert.equal(await world.locator('[data-selected=true]').count(),n>=5?3:0);
  assert.equal(await world.locator('[data-trip-copy][data-stored=true]').count(),n<6?0:n===6?1:3);
  assert.match(await world.locator("[data-trip-ack]").textContent(),n===8?/Confirmed/:/Pending/);
  if(n>=5)assert.match(await world.locator("[data-uj-set]").textContent(),/\[2, 4, 6\]/);
  if(n>=4)assert.match(await world.locator("[data-uj-pg]").textContent(),/PG: 4/);
  const fit=await scene.evaluate(el=>{const s=el.querySelector(".trip-stage").getBoundingClientRect(),f=el.querySelector(".uj-editorial").getBoundingClientRect(),m=el.querySelector("main").getBoundingClientRect();return s.right<=f.left+1&&f.right<=m.right+1&&f.bottom<=m.bottom+1&&s.bottom<=m.bottom+1});assert.ok(fit,"Trip split fit");
  if(n>=6){const expected=n===6?["primary","disk0"]:n===7?["rep1","disk1","rep2","disk2"]:["ack1","ack2","done"];assert.deepEqual((await world.locator('[data-uj-route][opacity="1"]').evaluateAll(es=>es.map(e=>e.dataset.ujRoute))).sort(),expected.sort());}
  if(n===3){const routeClearance=await world.evaluate(root=>{const svg=root.querySelector(".uj-routes"),r=root.getBoundingClientRect(),sx=740/r.width,sy=558/r.height;const boxes=[...root.querySelectorAll('[data-uj-worker="1"],[data-uj-worker="2"]')].map(e=>{const b=e.getBoundingClientRect();return {x:(b.left-r.left)*sx,y:(b.top-r.top)*sy,w:b.width*sx,h:b.height*sy}});return ["mapReq","mapResp"].map(id=>{const p=svg.querySelector('[data-uj-route="'+id+'"]');let collisions=0;for(let i=0;i<=p.getTotalLength();i+=1){let a=p.getPointAtLength(i);if(boxes.some(b=>a.x>b.x-2&&a.x<b.x+b.w+2&&a.y>b.y-2&&a.y<b.y+b.h+2))collisions++}return{id,collisions}})});assert.ok(routeClearance.every(r=>r.collisions===0),JSON.stringify(routeClearance));const clearance=await world.evaluate(async root=>{const start=performance.now();let sampled=0,min=Infinity;while(performance.now()-start<11500){await new Promise(requestAnimationFrame);const el=root.querySelector('[data-trip-packet="map"]:not([hidden])');if(!el)continue;const a=root.getBoundingClientRect(),b=el.getBoundingClientRect();min=Math.min(min,b.left-a.left,a.right-b.right,b.top-a.top,a.bottom-b.bottom);sampled++}return {sampled,min}});assert.ok(clearance.sampled>0,"map packet sampled");assert.ok(clearance.min>=-0.5,"map packet clipped: "+JSON.stringify(clearance));}
  if([1,3,6,7,8].includes(n)){
   await page.waitForFunction(()=>[...document.querySelectorAll("#trip-camera-world [data-trip-packet]:not([hidden])")].some(e=>e.style.transform.includes("translate3d(")),null,{timeout:15000});
   const before=await world.locator('[data-trip-packet]:not([hidden])').evaluateAll(es=>es.map(e=>e.style.transform).join("|"));await page.waitForTimeout(500);const after=await world.locator('[data-trip-packet]:not([hidden])').evaluateAll(es=>es.map(e=>e.style.transform).join("|"));assert.notEqual(before,after,"original packet travel replays at settled state");
   assert.equal(await world.locator('[data-trip-copy][data-stored=true]').count(),n<6?0:n===6?1:3);
   assert.match(await world.locator("[data-trip-ack]").textContent(),n===8?/Confirmed/:/Pending/);
  }else assert.equal(await world.locator('[data-trip-packet]:not([hidden])').count(),0);
  assert.equal(await world.locator("[data-uj-stream]").count(),0);
  await page.screenshot({path:out+"/write-trip-"+n+".png"});
 }
 await page.evaluate(()=>document.activeElement?.blur());await page.keyboard.press("ArrowUp");assert.equal(await page.evaluate(()=>Reveal.getCurrentSlide().dataset.step),"7");await page.keyboard.press("ArrowDown");assert.equal(await page.evaluate(()=>Reveal.getCurrentSlide().dataset.step),"8");await page.keyboard.press("ArrowDown");await page.waitForFunction(()=>Reveal.getCurrentSlide()?.id==="ceph-pg-chapter");
 // Check every top-level entry for a nonblank active scene at three viewports.
 for(const viewport of [{width:1280,height:720},{width:1920,height:1080},{width:375,height:812}]){
   await page.setViewportSize(viewport);
   for(const id of ["slide-cluster-overview","meet-ceph","ceph-osd","slide-ceph-architecture","slide-placement-group","slide-three-copies-six-osds","slide-crush-mystery-box","slide-crush-map","slide-crush-basics","slide-select-three-osds","slide-acting-set-246","slide-ceph-write-trip","ceph-pg-chapter","ceph-crush-chapter"]){
     await open(id);
     const state=await page.evaluate(()=>{const s=Reveal.getCurrentSlide(),p=window.cephActiveScene?.()||s,r=p.getBoundingClientRect();return {id:s.id,hidden:p.hidden,width:r.width,height:r.height,title:p.querySelector("h2")?.textContent?.trim()}});
     assert.equal(state.id,id);assert.ok(!state.hidden&&state.width>0&&state.height>0&&state.title,"Blank scene: "+JSON.stringify(state));
     await page.screenshot({path:out+"/"+viewport.width+"-"+id+".png"});
   }
 }
 assert.deepEqual(errors,[],"Browser errors");
 assert.deepEqual(regressions,[],"Recorded navigation regressions");
 console.log("CEPH PIXEL BROWSER QA PASS",out);
}catch(error){await page.screenshot({path:out+"/failure.png"}).catch(()=>{});throw error}finally{await browser.close();await new Promise(r=>server.close(r))}
