/* Step-local animation, deterministic restart and no automatic step advance. */
(()=>{
"use strict";
let active=null,epoch=0,timers=new Set(),lookupWheel=-Infinity,lookupWheelEvent=-Infinity,lookupDir=0;const offset=6;
const q=(s,x)=>s.querySelector(x),qa=(s,x)=>[...s.querySelectorAll(x)];
const text=(s,sel,value)=>{const e=q(s,sel);if(e)e.textContent=value};
const mapping=o=>({index:Math.floor(o/4),within:o%4,lengthKiB:4});
function highlight(s,k,on=true,color="#2563eb"){const e=q(s,'[data-cc-part="'+k+'"]');if(e){e.dataset.ccActive=String(on);e.style.setProperty("--active",color)}}
function clear(g){g.dataset.running="false";q(g,".cc-packet")?.setAttribute("visibility","hidden");try{q(g,"animateMotion")?.endElement()}catch{}}
function stop(){epoch++;timers.forEach(clearTimeout);timers.clear();if(active){qa(active,".cc-route").forEach(clear);qa(active,"[data-cc-part]").forEach(e=>e.dataset.ccActive="false");active.dataset.insideFlow="false";active.dataset.translationFlow="false";active.dataset.live="false";active=null}}
function applyMapping(s,o){const m=mapping(o);text(s,"[data-cc-in]","Disk Offset: "+o+" MiB");text(s,"[data-cc-out]","Object "+m.index);text(s,"[data-cc-out-offset]","Object Offset: "+m.within+" MiB");s.dataset.mapped="true";}
function operation(s,k,title,detail){const tile=q(s,"[data-cc-operation]");if(tile)tile.dataset.kind=k;text(s,"[data-cc-kind]",k);text(s,"[data-cc-op-title]",title);text(s,"[data-cc-op-detail]",detail)}
function finish(s,n){
 if(n===0){highlight(s,"volume");[0,2,4].forEach(i=>highlight(s,"disk"+i,true,"#94a3b8"))}
 if(n===1)highlight(s,"rbd",true,"#b91c1c");
 if(n===2){operation(s,"BLOCK WRITE","Offset 6 MiB","Length 4 KiB · received by RBD");const tile=q(s,"[data-cc-operation]");if(tile)tile.dataset.received="true";highlight(s,"rbd",true,"#b91c1c")}
 if(n===3)applyMapping(s,offset);
 if(n===4){text(s,"[data-cc-map]","Primary: osd.0");text(s,"[data-cc-client-map]","Cluster map cached ✓");const e=q(s,"[data-cc-knowledge]");if(e)e.dataset.ready="true";highlight(s,"rbd",true,"#d97706")}
 if(n>=5){const e=q(s,"[data-cc-stored]");if(e)e.dataset.ccStored="true"}
 if(n===6)highlight(s,"app");
 if(n===7)highlight(s,"rbd");
}
function paintLookup(slide,s,state){
 const on=state==="B";slide.dataset.lookupStep=on?"B":"A";s.dataset.lookupState=on?"on":"off";
 text(s,"[data-cc-client-map]",on?"Cluster map cached ✓":"No cluster map · Cache empty");
 text(s,"[data-cc-map]",on?"Primary: osd.0 ✓":"Primary: waiting for map…");
 text(s,"[data-lookup-status]",on?"ACTIVE · EPOCH 42":"OFF · STANDBY");
 text(s,"[data-lookup-eyebrow]",on?"5B · CLIENT-SIDE PLACEMENT":"5A · CLUSTER MAP LOOKUP");
 text(s,"[data-lookup-headline]",on?"The client calculates placement locally.":"The client fetches the Cluster Map from a Monitor.");
 const knowledge=q(s,"[data-cc-knowledge]");if(knowledge)knowledge.dataset.ready=String(on);
 const takeaway=q(s,"[data-lookup-takeaway]");if(takeaway)takeaway.innerHTML=on?"Once the <strong>Cluster Map</strong> turns <strong>ON</strong> in the client's cache, the client uses CRUSH and the current map to calculate that <strong>Object 1</strong> belongs on <strong>osd.0</strong> — with no per-object lookup queries to the Monitor.":"The client requests cluster information first. Placement waits until the cluster map is available.";
 if(typeof window.syncCephRail==="function"&&Reveal.getCurrentSlide()===slide)window.syncCephRail();
}
function start(slide,delay=800,lookupState){
 const state=lookupState||slide?.dataset?.lookupStep||"A";
 stop();const s=slide?.querySelector("[data-client-stage]");if(!s)return;active=s;s.dataset.live="true";
 const n=Number(s.dataset.clientStage),id=++epoch,valid=()=>epoch===id&&active===s&&Reveal.getCurrentSlide()===slide&&!document.hidden;
 const later=(fn,ms)=>{const t=setTimeout(()=>{timers.delete(t);if(valid())fn()},ms);timers.add(t)};
 qa(s,".cc-route").forEach(g=>{clear(g);g.dataset.done="false"});
 qa(s,"[data-cc-part]").forEach(e=>e.dataset.ccActive="false");
 if(n===3){applyMapping(s,offset);s.dataset.mapped="false"}
 if(n===4)paintLookup(slide,s,state);
 if(n===5){const e=q(s,"[data-cc-stored]");if(e)e.dataset.ccStored="false"}
 if(n===2){operation(s,"SQL REQUEST","Order #1042","Online Shop → MySQL Pod");const tile=q(s,"[data-cc-operation]");if(tile)tile.dataset.received="false"}
 if(matchMedia("(prefers-reduced-motion: reduce)").matches){qa(s,"[data-cc-part]").forEach(e=>e.style.opacity="");if(n!==4)finish(s,n);return}
 function flow(k,done){
  const g=q(s,'[data-cc-route="'+k+'"]');if(!g){done();return}
  const ms=Math.max(850,Number(g.dataset.ms)||2800);if(g.dataset.running==="true"){later(done,ms);return}clear(g);g.style.setProperty("--duration",ms+"ms");void g.getBoundingClientRect();g.dataset.running="true";
  const p=q(g,".cc-packet"),m=q(g,"animateMotion");if(p&&m){p.setAttribute("visibility","visible");try{m.beginElement()}catch{p.setAttribute("visibility","hidden")}}
  later(()=>{g.dataset.done="true";done()},ms)
 }
 function chain(steps,done){if(!steps.length){done?.();return}const [first,...rest]=steps;flow(first[0],()=>{first[1]?.();later(()=>chain(rest,done),160)})}
 const run=[
 ()=>chain([["order",()=>highlight(s,"app")],["write",()=>{highlight(s,"app",false);highlight(s,"volume")}]],()=>finish(s,n)),
 ()=>{["file","block","kernel"].forEach(k=>flow(k,()=>{}));s.dataset.insideFlow="true";},
 ()=>{
  const keys=["order","file","block","kernel"],tile=q(s,"[data-cc-operation]");
  keys.forEach(k=>flow(k,()=>{}));
  const motion=q(s,'[data-cc-route="order"]')?.querySelector("animateMotion");
  const svg=motion?.ownerSVGElement;
  let startTime;try{startTime=motion?.getStartTime()}catch{}
  const initial=Number.isFinite(startTime)?startTime:svg?.getCurrentTime?.();
  let phase=-1;
  function update(p){
   if(p===phase)return;phase=p;
   ["shop","app","fs","volume","rbd"].forEach(k=>highlight(s,k,false));
   if(tile)tile.dataset.received="false";
   if(p===0){highlight(s,"shop");highlight(s,"app");operation(s,"SQL REQUEST","Order #1042","Online Shop → MySQL Pod")}
   if(p===1){highlight(s,"app");highlight(s,"fs");operation(s,"FILESYSTEM WRITE","Order #1042","Database file update")}
   if(p===2){highlight(s,"fs");highlight(s,"volume");operation(s,"BLOCK WRITE","4 KiB","Filesystem → /dev/rbd0")}
   if(p===3){highlight(s,"volume");operation(s,"BLOCK WRITE","Offset 6 MiB","Length 4 KiB · to RBD")}
   if(p===4){highlight(s,"volume",false);finish(s,n)}
  }
  const clock=performance.now();
  function tick(){
   if(!valid())return;
   const now=svg?.getCurrentTime?.();
   const elapsed=Number.isFinite(initial)&&Number.isFinite(now)?(now-initial)*1000:performance.now()-clock;
   const t=((elapsed%6400)+6400)%6400;
   update(t>=6080?4:Math.min(3,Math.floor(t/1600)));
   later(tick,40);
  }
  tick();
 },
 ()=>{flow("seek",()=>{});flow("inner",()=>finish(s,n));s.dataset.translationFlow="true";later(()=>applyMapping(s,offset),1400)},
 ()=>{if(state==="B"){flow("calculate",()=>{});return}flow("monReq",()=>{});flow("map",()=>{});},
 ()=>chain([["data",()=>{highlight(s,"rbd",false);highlight(s,"osd0")}],["disk",()=>{highlight(s,"osd0",false);highlight(s,"disk0",true,"#16a34a");finish(s,n)}]]),
 ()=>chain([["r1",()=>highlight(s,"fs",true,"#7c3aed")],["r2",()=>{highlight(s,"fs",false);highlight(s,"volume",true,"#7c3aed")}],["r3",()=>{highlight(s,"volume",false);highlight(s,"rbd",true,"#7c3aed")}],["read",()=>{highlight(s,"rbd",false);highlight(s,"osd0",true,"#7c3aed")}],["readDisk",()=>highlight(s,"disk0",true,"#7c3aed")],["returnDisk",()=>highlight(s,"disk0",false)],["return",()=>{highlight(s,"osd0",false);highlight(s,"rbd")}],["u3",()=>{highlight(s,"rbd",false);highlight(s,"volume")}],["u2",()=>{highlight(s,"volume",false);highlight(s,"fs")}],["u1",()=>{highlight(s,"fs",false);finish(s,n)}]]),
 ()=>{highlight(s,"app");later(()=>{highlight(s,"app",false);highlight(s,"rbd");chain([["monReq",()=>highlight(s,"mon",true,"#d97706")],["map",()=>highlight(s,"mon",false)],["data",()=>highlight(s,"osd0")],["disk",()=>{highlight(s,"osd0",false);finish(s,n)}]])},850)}
 ];
 later(run[n],delay);
}
const isLookup=slide=>slide?.id==="ceph-client-step-5";
function enter(e){
 const slide=e.currentSlide||Reveal.getCurrentSlide();
 if(isLookup(slide)){
  const prev=e.previousSlide,back=prev&&Boolean(slide.compareDocumentPosition(prev)&Node.DOCUMENT_POSITION_FOLLOWING);
  lookupWheel=performance.now();lookupWheelEvent=lookupWheel;lookupDir=0;
  start(slide,back?80:800,back?"B":"A");
 }else start(slide);
}
function advanceLookup(d){
 const slide=Reveal.getCurrentSlide();if(!isLookup(slide))return false;
 const state=slide.dataset.lookupStep||"A";
 if((d>0&&state==="A")||(d<0&&state==="B")){
  start(slide,100,d>0?"B":"A");lookupWheel=performance.now();return true;
 }return false;
}
function lookupNavigate(d){if(!advanceLookup(d)&&typeof window.leaveCephLookup==="function")window.leaveCephLookup(d)}
window.addEventListener("wheel",e=>{
 const slide=Reveal.getCurrentSlide();if(!Reveal.isReady()||!isLookup(slide)||Reveal.isOverview()||e.ctrlKey||e.metaKey||!e.deltaY)return;
 e.preventDefault();e.stopImmediatePropagation();
 const now=performance.now(),d=Math.sign(e.deltaY),fresh=now-lookupWheelEvent>180||d!==lookupDir;lookupWheelEvent=now;lookupDir=d;
 if(now-lookupWheel<400||(!fresh&&e.deltaMode===0))return;
 lookupWheel=now;lookupNavigate(d);
},{capture:true,passive:false});
window.addEventListener("keydown",e=>{
 if(!isLookup(Reveal.getCurrentSlide())||!["ArrowDown","ArrowUp"].includes(e.key)||e.ctrlKey||e.metaKey||e.altKey||e.target.closest?.("input,textarea,select,[contenteditable]"))return;
 e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)lookupNavigate(e.key==="ArrowDown"?1:-1);
},{capture:true});
Reveal.on("ready",enter);Reveal.on("slidechanged",enter);document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();else if(Reveal.isReady())start(Reveal.getCurrentSlide(),300)});
window.CephClientFlow={start,stop,mapping,advanceLookup};
})();