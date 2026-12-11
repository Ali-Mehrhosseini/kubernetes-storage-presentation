/* CRUSH teaching simulation: phase ordering and exact SVG paths. */
(()=>{
 let active=null,epoch=0,timers=new Set();
 const all=(s,q)=>[...s.querySelectorAll(q)];
 function later(fn,ms){const id=setTimeout(()=>{timers.delete(id);fn()},ms);timers.add(id)}
 function status(s,text,confirmed=false){const e=s.querySelector("[data-cr-status]");if(e){e.textContent=text;e.dataset.confirmed=String(confirmed)}}
 function save(s,i,on){const e=s.querySelector('[data-cr-disk="'+i+'"]');if(!e)return;e.dataset.saved=String(on);e.classList.remove("cr5-arrived");if(on){void e.offsetWidth;e.classList.add("cr5-arrived")}const c=s.querySelector("[data-cr-count]");if(c)c.textContent=all(s,'[data-cr-disk][data-saved=true]').length+" / 3 disks committed"}
 function hide(s){all(s,"[data-cr-route]").forEach(r=>{r.classList.remove("cr5-running");r.dataset.hidden=String(!r.classList.contains("cr5-pipe"));r.querySelector(".cr5-flight").setAttribute("visibility","hidden");try{r.querySelector("animateMotion,[data-px-legacy-motion]").endElement()}catch{}})}
 function settle(s){const n=Number(s.dataset.crStep);hide(s);if(n===2){save(s,0,true);status(s,"Local write complete · no client ACK")}if(n>=3){[0,1,2].forEach(i=>save(s,i,true));status(s,"Write confirmed ✓",true)}if(n===1)all(s,"[data-cr-math]").forEach(e=>e.classList.remove("cr5-active"))}
 function stop(){epoch++;timers.forEach(clearTimeout);timers.clear();if(active){settle(active);active=null}}
 function play(s,delay=850){
  stop();const stage=s?.querySelector("[data-cr-stage]");if(!stage)return;active=stage;
  const n=Number(stage.dataset.crStep);if(n===0)return;
  const run=++epoch,valid=()=>epoch===run&&active===stage&&(window.cephActiveScene?.()||Reveal.getCurrentSlide())===s&&!document.hidden;
  function route(k,done){
   if(!valid())return;const r=stage.querySelector('[data-cr-route="'+k+'"]');if(!r){done();return}
   const m=r.querySelector("animateMotion,[data-px-legacy-motion]"),g=r.querySelector(".cr5-flight"),ms=parseFloat(m.getAttribute("dur"))*1000;
   r.dataset.hidden="false";r.style.setProperty("--duration",ms+"ms");r.classList.add("cr5-running");g.setAttribute("visibility","visible");
   let finished=false;function arrive(){if(finished||!valid())return;finished=true;g.setAttribute("visibility","hidden");r.classList.remove("cr5-running");r.dataset.hidden=String(!r.classList.contains("cr5-pipe"));try{m.endElement()}catch{}done()}
   try{m.beginElement()}catch{}later(arrive,ms);
  }
  function parallel(keys,done){let left=keys.length;keys.forEach(k=>route(k,()=>{if(--left===0)done()}))}
  function reset(){hide(stage);[0,1,2].forEach(i=>save(stage,i,n===3&&i===0));status(stage,n===3?"Waiting for 3/3 commits":n>=2?"Sending Object A":"");all(stage,"[data-cr-math]").forEach(e=>e.classList.remove("cr5-active"))}
  function math(k){all(stage,"[data-cr-math]").forEach(e=>e.classList.toggle("cr5-active",e.dataset.crMath===k))}
  function cycle(){
   if(!valid())return;reset();
   if(n===1){math("object");route("hash",()=>{math("pg");route("crush",()=>{math("target");later(cycle,1500)})});return}
   const replicas=()=>{status(stage,"Waiting for 3/3 commits");let remaining=2;
    [1,2].forEach(i=>route("rep"+i,()=>route("local"+i,()=>{save(stage,i,true);route("ack"+i,()=>{if(--remaining===0)route("ack",()=>{status(stage,"Write confirmed ✓",true);later(cycle,2600)})})})));
   };
   if(n===3){replicas();return}
   route("client",()=>route("local0",()=>{save(stage,0,true);if(n===2){status(stage,"Local write complete · no client ACK");later(cycle,2600)}else replicas()}));
  }
  reset();if(matchMedia("(prefers-reduced-motion: reduce)").matches){settle(stage);return}later(cycle,delay);
 }
 window.CephCrushFlow={start:play,stop};
 Reveal.on("ready",e=>{if(!window.cephActiveScene)play(e.currentSlide||Reveal.getCurrentSlide())});Reveal.on("slidechanged",e=>{if(!window.cephActiveScene)play(e.currentSlide)});
 document.addEventListener("click",e=>{if(e.target.closest("[data-cr-replay]")){e.preventDefault();e.stopPropagation();play((window.cephActiveScene?.()||Reveal.getCurrentSlide()),0)}});
 document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();else if(Reveal.isReady())play((window.cephActiveScene?.()||Reveal.getCurrentSlide()),300)});
})();
