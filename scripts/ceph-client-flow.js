/* Step-local animation, deterministic restart and no automatic step advance. */
(()=>{
"use strict";
let active=null,epoch=0,timers=new Set(),lookupWheel=-Infinity,lookupWheelEvent=-Infinity,lookupDir=0,writeJump=null;const offset=6;
const q=(s,x)=>s.querySelector(x),qa=(s,x)=>[...s.querySelectorAll(x)];
const text=(s,sel,value)=>{const e=q(s,sel);if(e)e.textContent=value};
const mapping=o=>({index:Math.floor(o/4),within:o%4,lengthKiB:4});
function highlight(s,k,on=true,color="#2563eb"){const e=q(s,'[data-cc-part="'+k+'"]');if(e){e.dataset.ccActive=String(on);e.style.setProperty("--active",color)}}
function clear(g){g.dataset.running="false";q(g,".cc-packet")?.setAttribute("visibility","hidden");try{q(g,"animateMotion")?.endElement()}catch{}}
function stop(){writeJump=null;epoch++;timers.forEach(clearTimeout);timers.clear();if(active){qa(active,".cc-route").forEach(clear);qa(active,"[data-cc-part]").forEach(e=>e.dataset.ccActive="false");active.dataset.insideFlow="false";active.dataset.translationFlow="false";active.dataset.live="false";active=null}}
function applyMapping(s,o){const m=mapping(o);text(s,"[data-cc-in]","Disk Offset: "+o+" MiB");text(s,"[data-cc-out]","Object "+m.index);text(s,"[data-cc-out-offset]","Object Offset: "+m.within+" MiB");s.dataset.mapped="true";}
function operation(s,k,title,detail){const tile=q(s,"[data-cc-operation]");if(tile)tile.dataset.kind=k;text(s,"[data-cc-kind]",k);text(s,"[data-cc-op-title]",title);text(s,"[data-cc-op-detail]",detail)}
const writePhases=[["APPLICATION SQL","Save Order #1042","SQL INSERT sent to MySQL Pod","The <strong>Online Shop</strong> sends an application request (<strong>Order #1042</strong>) to <strong>MySQL</strong> — it knows nothing about Ceph or disks.","#2563eb","shop","app"],["FILESYSTEM WRITE","Order #1042 (File Write)","Database updates InnoDB data files","<strong>MySQL</strong> writes database records as normal <strong>POSIX file updates</strong> to the <strong>ext4 filesystem</strong>.","#2563eb","app","fs"],["LINUX BLOCK I/O","Offset 6 MiB · 4 KiB","File offsets translated to device blocks","The <strong>ext4 filesystem</strong> translates file offsets into raw <strong>4 KiB block writes</strong> on <strong>/dev/rbd0</strong> in this example.","#4f46e5","fs","volume"],["CEPH RBD CLIENT","4 KiB Block Operation","Received by Ceph RBD kernel client","The <strong>Ceph RBD kernel client</strong> receives <strong>block operations rather than application files</strong> and prepares them for Ceph.","#dc2626","volume","rbd"]];
function paintWritePhase(s,p,animate=true){
 const [kind,title,detail,body,color,source,target]=writePhases[p-1],tile=q(s,"[data-cc-operation]"),takeaway=q(s,"[data-write-takeaway]");
 s.dataset.writePhase=String(p);s.style.setProperty("--write-accent",color);
 operation(s,p+" / 4 · "+kind,title,detail);
 if(tile)tile.dataset.received=String(p===4);
 if(takeaway)takeaway.innerHTML=body;
 qa(s,"[data-write-select]").forEach(e=>{e.setAttribute("aria-pressed",String(Number(e.dataset.writeSelect)===p));highlight(s,e.dataset.ccPart,false)});
 highlight(s,source,true,color);highlight(s,target,true,color);
 qa(s,"[data-write-dot]").forEach(e=>e.dataset.active=String(Number(e.dataset.writeDot)===p));
 q(s,".cc-write-progress")?.setAttribute("aria-label","Phase "+p+" of 4");
 qa(s,".cc-write-route").forEach(g=>{const on=Number(g.dataset.lane)===p;g.dataset.phaseActive=String(on);q(g,".cc-packet")?.setAttribute("visibility",on&&g.dataset.running==="true"?"visible":"hidden")});
 if(animate&&!matchMedia("(prefers-reduced-motion: reduce)").matches)for(const e of [tile,takeaway])e?.animate?.([{opacity:.55,transform:"translateY(4px)"},{opacity:1,transform:"translateY(0)"}],{duration:350,easing:"ease",fill:"none"});
}
function finish(s,n){
 if(n===0){highlight(s,"volume");[0,2,4].forEach(i=>highlight(s,"disk"+i,true,"#94a3b8"))}
 if(n===1)highlight(s,"rbd",true,"#b91c1c");
 if(n===2)paintWritePhase(s,4,false);
 if(n===3)applyMapping(s,offset);
 if(n===4){text(s,"[data-cc-map]","Primary: osd.0");text(s,"[data-cc-client-map]","Cluster map cached ✓");const e=q(s,"[data-cc-knowledge]");if(e)e.dataset.ready="true";highlight(s,"rbd",true,"#d97706")}
 if(n>=5){const e=q(s,"[data-cc-stored]");if(e)e.dataset.ccStored="true"}
 if(n===6)highlight(s,"app");
 if(n===7)highlight(s,"rbd");
}
function paintLookup(slide,s,state){
 const on=state==="B";slide.dataset.lookupStep=on?"B":"A";s.dataset.lookupState=on?"on":"off";
 text(s,"[data-cc-client-map]",on?"Cluster map cached ✓":"Cache empty · Fetching map…");
 text(s,"[data-cc-map]",on?"Primary: osd.0 ✓":"Primary: waiting for map…");
 text(s,"[data-lookup-status]",on?"ACTIVE · EPOCH 42":"OFF · STANDBY");
 text(s,"[data-lookup-eyebrow]",on?"CLIENT-SIDE PLACEMENT":"CLUSTER MAP LOOKUP");
 text(s,"[data-lookup-headline]",on?"The client calculates placement locally.":"The client fetches the Cluster Map from a Monitor.");
 const knowledge=q(s,"[data-cc-knowledge]");if(knowledge)knowledge.dataset.ready=String(on);
 const takeaway=q(s,"[data-lookup-takeaway]");if(takeaway)takeaway.innerHTML=on?"Once the <strong>Cluster Map</strong> turns <strong>ON</strong> in the client's cache, the client uses CRUSH and the current map to calculate that <strong>Object 1</strong> belongs on <strong>osd.0</strong> — with no per-object lookup queries to the Monitor.":"The client requests cluster information first. Placement waits until the cluster map is available.";
 
}
function start(slide,delay=800,lookupState){
 const state=lookupState||slide?.dataset?.lookupStep||"A";
 stop();const s=slide?.querySelector("[data-client-stage]");if(!s)return;active=s;s.dataset.live="true";
 const n=Number(s.dataset.clientStage),id=++epoch,valid=()=>epoch===id&&active===s&&(window.cephActiveScene?.()||Reveal.getCurrentSlide())===slide&&!document.hidden;
 const later=(fn,ms)=>{const t=setTimeout(()=>{timers.delete(t);if(valid())fn()},ms);timers.add(t)};
 qa(s,".cc-route").forEach(g=>{clear(g);g.dataset.done="false"});
 qa(s,"[data-cc-part]").forEach(e=>e.dataset.ccActive="false");
 if(n===3){applyMapping(s,offset);s.dataset.mapped="false"}
 if(n===4)paintLookup(slide,s,"A");
 if(n===5){const e=q(s,"[data-cc-stored]");if(e)e.dataset.ccStored="false"}
 if(n===2)paintWritePhase(s,1,false);
 if(matchMedia("(prefers-reduced-motion: reduce)").matches){qa(s,"[data-cc-part]").forEach(e=>e.style.opacity="");if(n===2){writeJump=p=>paintWritePhase(s,p,false)}else if(n!==4)finish(s,n);return}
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
  const keys=["order","file","block","kernel"],svg=q(s,".cc-write-wires");
  // One SMIL clock for all routes; the panel samples that same clock.
  try{svg?.setCurrentTime(0)}catch{}
  keys.forEach(k=>flow(k,()=>{}));
  const motion=q(s,'[data-cc-route="order"]')?.querySelector("animateMotion");
  let startTime;try{startTime=motion?.getStartTime()}catch{}
  const initial=Number.isFinite(startTime)?startTime:(svg?.getCurrentTime?.()||0);
  let clock=performance.now(),phase=0;
  function update(p,force=false){if(p===phase&&!force)return;phase=p;paintWritePhase(s,p,true)}
  function tick(){
   if(!valid())return;
   const now=svg?.getCurrentTime?.(),elapsed=Number.isFinite(now)?(now-initial)*1000:performance.now()-clock;
   const t=((elapsed%8000)+8000)%8000;
   update(1+Math.min(3,Math.floor(t/2000)));
   later(tick,25);
  }
  writeJump=p=>{if(!valid())return;const target=(p-1)*2;try{svg?.setCurrentTime(initial+target+.001)}catch{}clock=performance.now()-target*1000;update(p,true)};
  tick();
 },
 ()=>{flow("seek",()=>{});flow("inner",()=>finish(s,n));s.dataset.translationFlow="true";later(()=>applyMapping(s,offset),1400)},
 ()=>{
  const keys=["monReq","map","calculate"],groups=keys.map(k=>q(s,'[data-cc-route="'+k+'"]')),svg=q(s,".cc-lookup-wires");
  for(const svg of [q(s,".cc-lookup-wires"),q(s,".cc-lookup-calculation-wire")])try{svg?.setCurrentTime(0)}catch{}
  keys.forEach(k=>flow(k,()=>{}));
  const motion=groups[0]?.querySelector("animateMotion");let initial;try{initial=motion?.getStartTime()}catch{}
  const clock=performance.now();let phase=-1;
  function tick(){if(!valid())return;const now=svg?.getCurrentTime?.(),elapsed=Number.isFinite(initial)&&Number.isFinite(now)?(now-initial)*1000:performance.now()-clock,t=((elapsed%6500)+6500)%6500,p=t<1800?0:t<3400?1:2;
   if(p!==phase){phase=p;paintLookup(slide,s,p===2?"B":"A");groups.forEach((g,i)=>{if(g){g.dataset.phaseActive=String(i===p);q(g,".cc-packet")?.setAttribute("visibility",i===p?"visible":"hidden")}})}
   later(tick,20);
  }tick();
 },
 ()=>chain([["data",()=>{highlight(s,"rbd",false);highlight(s,"osd0")}],["disk",()=>{highlight(s,"osd0",false);highlight(s,"disk0",true,"#16a34a");finish(s,n)}]]),
 ()=>chain([["r1",()=>highlight(s,"fs",true,"#7c3aed")],["r2",()=>{highlight(s,"fs",false);highlight(s,"volume",true,"#7c3aed")}],["r3",()=>{highlight(s,"volume",false);highlight(s,"rbd",true,"#7c3aed")}],["read",()=>{highlight(s,"rbd",false);highlight(s,"osd0",true,"#7c3aed")}],["readDisk",()=>highlight(s,"disk0",true,"#7c3aed")],["returnDisk",()=>highlight(s,"disk0",false)],["return",()=>{highlight(s,"osd0",false);highlight(s,"rbd")}],["u3",()=>{highlight(s,"rbd",false);highlight(s,"volume")}],["u2",()=>{highlight(s,"volume",false);highlight(s,"fs")}],["u1",()=>{highlight(s,"fs",false);finish(s,n)}]]),
 ()=>{highlight(s,"app");later(()=>{highlight(s,"app",false);highlight(s,"rbd");chain([["monReq",()=>highlight(s,"mon",true,"#d97706")],["map",()=>highlight(s,"mon",false)],["data",()=>highlight(s,"osd0")],["disk",()=>{highlight(s,"osd0",false);finish(s,n)}]])},850)}
 ];
 later(run[n],delay);
}
function selectWritePhase(e){
 const target=e.target?.closest?.("[data-write-select]"),slide=(window.cephActiveScene?.()||Reveal.getCurrentSlide());
 if(!target||slide?.id!=="ceph-client-step-3"||!slide.contains(target))return;
 if(e.type==="keydown"&&!["Enter"," "].includes(e.key))return;
 e.preventDefault();e.stopImmediatePropagation();
 const p=Number(target.dataset.writeSelect);if(p<1||p>4)return;
 if(writeJump)writeJump(p);else{start(slide,0);setTimeout(()=>{if((window.cephActiveScene?.()||Reveal.getCurrentSlide())===slide)writeJump?.(p)},30)}
}
window.addEventListener("click",selectWritePhase,true);
window.addEventListener("keydown",selectWritePhase,true);
const isLookup=slide=>false;
function enter(e){
 const slide=e.currentSlide||(window.cephActiveScene?.()||Reveal.getCurrentSlide());
 if(isLookup(slide)){
  const prev=e.previousSlide,back=prev&&Boolean(slide.compareDocumentPosition(prev)&Node.DOCUMENT_POSITION_FOLLOWING);
  lookupWheel=performance.now();lookupWheelEvent=lookupWheel;lookupDir=0;
  start(slide,back?80:800,back?"B":"A");
 }else start(slide);
}
function advanceLookup(d){
 const slide=(window.cephActiveScene?.()||Reveal.getCurrentSlide());if(!isLookup(slide))return false;
 const state=slide.dataset.lookupStep||"A";
 if((d>0&&state==="A")||(d<0&&state==="B")){
  start(slide,100,d>0?"B":"A");lookupWheel=performance.now();return true;
 }return false;
}
function lookupNavigate(d){if(!advanceLookup(d)&&typeof window.leaveCephLookup==="function")window.leaveCephLookup(d)}
window.addEventListener("wheel",e=>{
 const slide=(window.cephActiveScene?.()||Reveal.getCurrentSlide());if(!Reveal.isReady()||!isLookup(slide)||Reveal.isOverview()||e.ctrlKey||e.metaKey||!e.deltaY)return;
 e.preventDefault();e.stopImmediatePropagation();
 const now=performance.now(),d=Math.sign(e.deltaY),fresh=now-lookupWheelEvent>180||d!==lookupDir;lookupWheelEvent=now;lookupDir=d;
 if(now-lookupWheel<400||(!fresh&&e.deltaMode===0))return;
 lookupWheel=now;lookupNavigate(d);
},{capture:true,passive:false});
window.addEventListener("keydown",e=>{
 if(!isLookup((window.cephActiveScene?.()||Reveal.getCurrentSlide()))||!["ArrowDown","ArrowUp"].includes(e.key)||e.ctrlKey||e.metaKey||e.altKey||e.target.closest?.("input,textarea,select,[contenteditable]"))return;
 e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)lookupNavigate(e.key==="ArrowDown"?1:-1);
},{capture:true});
Reveal.on("ready",e=>{if(!window.cephActiveScene)enter(e)});Reveal.on("slidechanged",e=>{if(!window.cephActiveScene)enter(e)});document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();else if(Reveal.isReady())start((window.cephActiveScene?.()||Reveal.getCurrentSlide()),300)});
window.CephClientFlow={start,stop,mapping,advanceLookup};
})();