/* Object lesson: repeat a deterministic example, preserving stored bytes on replay.
   No auto-advance. The client-to-primary and OSD-to-disk phases are distinct. */
(()=>{
"use strict";
let active=null,epoch=0,timers=new Set();
const q=(s,x)=>s.querySelector(x),qa=(s,x)=>[...s.querySelectorAll(x)];
const colors=["#2563eb","#7c3aed","#b45309"];
function clearRoute(g){
 g.dataset.running="false";
 const p=q(g,".oc-packet");if(p)p.setAttribute("visibility","hidden");
 try{q(g,"animateMotion")?.endElement()}catch{}
}
function settle(s){
 qa(s,".oc-route").forEach(clearRoute);qa(s,"[data-oc-osd]").forEach(e=>e.dataset.receiving="false");
 qa(s,"[data-oc-source]").forEach(e=>e.dataset.dispatched="false");
}
function saved(s,kind,i,flash=false){
 const e=q(s,'[data-oc-'+kind+'="'+i+'"]');if(!e)return;
 e.dataset.saved="true";
 if(flash){const disk=q(s,'[data-oc-disk="'+(i*2)+'"]');if(disk){disk.dataset.arrival="false";void disk.offsetWidth;disk.dataset.arrival="true"}}
}
function finish(s,n){settle(s);if(n>=2)[0,1,2].forEach(i=>saved(s,"primary",i));if(n===3)[1,2].forEach(i=>saved(s,"copy",i))}
function stop(){
 epoch++;timers.forEach(clearTimeout);timers.clear();
 if(active){finish(active,Number(active.dataset.objectStep));active.dataset.live="false";active=null}
}
function start(slide,delay=850){
 stop();const s=slide?.querySelector("[data-object-stage].obj-cluster-stage");if(!s)return;
 active=s;s.dataset.live="true";const n=Number(s.dataset.objectStep),id=++epoch;
 qa(s,".oc-stored").forEach(e=>e.dataset.saved="false");
 if(n===3)[0,1,2].forEach(i=>saved(s,"primary",i));
 if(matchMedia("(prefers-reduced-motion: reduce)").matches){finish(s,n);return}
 const valid=()=>id===epoch&&active===s&&Reveal.getCurrentSlide()===slide&&!document.hidden;
 const later=(fn,ms)=>{const t=setTimeout(()=>{timers.delete(t);if(valid())fn()},ms);timers.add(t)};
 function flow(k,done){
  const g=q(s,'[data-oc-route="'+k+'"]');if(!g){done();return}
  clearRoute(g);const ms=Number(g.dataset.duration);g.style.setProperty("--duration",ms+"ms");void g.getBoundingClientRect();
  g.dataset.running="true";
  const p=q(g,".oc-packet"),m=q(g,"animateMotion");
  if(p&&m){p.setAttribute("visibility","visible");try{m.beginElement()}catch{p.setAttribute("visibility","hidden")}}
  later(()=>{clearRoute(g);done()},ms)
 }
 function osd(i,on,c){const e=q(s,'[data-oc-osd="'+(i*2)+'"]');if(e){e.dataset.receiving=String(on);e.style.setProperty("--active-color",c)}}
 function overview(){flow("input",()=>flow("block",()=>later(overview,800)))}
 function send(i){
  const source=q(s,'[data-oc-source="'+i+'"]');if(source)source.dataset.dispatched="true";
  flow("send"+i,()=>{osd(i,true,colors[i]);flow("write"+i,()=>{saved(s,"primary",i,true);osd(i,false,colors[i]);if(i<2)later(()=>send(i+1),280);else later(()=>{qa(s,"[data-oc-source]").forEach(e=>e.dataset.dispatched="false");send(0)},1600)})})
 }
 function replicate(i){
  osd(0,true,"#2563eb");
  flow("rep"+i,()=>{osd(i,true,"#16a34a");flow("save"+i,()=>{saved(s,"copy",i,true);osd(i,false,"#16a34a");if(i===1)later(()=>replicate(2),320);else{osd(0,false,"#2563eb");later(()=>replicate(1),1800)}})})
 }
 later(n<2?overview:n===2?()=>send(0):()=>replicate(1),delay)
}
window.CephObjectFlow={start,stop};
Reveal.on("ready",e=>start(e.currentSlide||Reveal.getCurrentSlide()));Reveal.on("slidechanged",e=>start(e.currentSlide));
document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();else if(Reveal.isReady())start(Reveal.getCurrentSlide(),300)});
})();
