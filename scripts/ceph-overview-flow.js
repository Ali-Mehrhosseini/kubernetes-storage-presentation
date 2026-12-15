/* Overview only. Deterministic timeline, persistent final state, no automatic advancement. */
(()=>{
"use strict";
let active=null,epoch=0,timers=new Set();
const q=(s,x)=>s.querySelector(x),qa=(s,x)=>[...s.querySelectorAll(x)];
const text=(s,k,v)=>{const e=q(s,k);if(e)e.textContent=v};
const part=(s,k,on=true,c="#2563eb")=>{const e=q(s,'[data-ov-part="'+k+'"]');if(e){e.dataset.active=String(on);e.style.setProperty("--active",c)}};
const save=(s,i)=>{const e=q(s,'[data-ov-store="'+i+'"]');if(e)e.dataset.saved="true";part(s,"disk"+i,true,"#15803d")};
const metrics=s=>{text(s,"[data-ov-util]","42%");text(s,"[data-ov-health]","OK");text(s,"[data-ov-iops]","820")};
function clear(g){g.dataset.running="false";q(g,".ov-packet")?.setAttribute("visibility","hidden");try{q(g,"animateMotion,[data-px-legacy-motion]")?.endElement()}catch{}}
function stop(){epoch++;timers.forEach(clearTimeout);timers.clear();if(active){qa(active,".ov-route").forEach(clear);active.dataset.live="false";active=null}}
function start(slide,delay=750){
 stop();const s=slide?.querySelector("[data-ov-stage]");if(!s)return;active=s;s.dataset.live="true";const n=Number(s.dataset.ovStage),id=++epoch;
 const valid=()=>epoch===id&&active===s&&(window.cephActiveScene?.()||Reveal.getCurrentSlide())===slide&&!document.hidden;
 const later=(fn,ms)=>{const t=setTimeout(()=>{timers.delete(t);if(valid())fn()},ms);timers.add(t)};
 qa(s,".ov-route").forEach(g=>{clear(g);g.dataset.done="false"});
 qa(s,"[data-ov-part]").forEach(e=>e.dataset.active="false");qa(s,"[data-ov-store]").forEach(e=>e.dataset.saved=String(n===6&&[0,2,4].includes(+e.dataset.ovStore)));
 s.dataset.highlight="";s.dataset.zoom="";if(n===2)text(s,"[data-ov-map]","Available OSDs");if(n===3||n===5){text(s,"[data-ov-util]","—");text(s,"[data-ov-health]","—");text(s,"[data-ov-iops]","—")}
 const finish=(repeat=true)=>{s.dataset.highlight="";s.dataset.zoom="";qa(s,"[data-ov-part]").forEach(e=>e.dataset.active="false");if(n===1){save(s,0);save(s,4)}if(n===2)text(s,"[data-ov-map]","Cluster map available");if(n===3||n===5)metrics(s);if(n===5){[0,2,4].forEach(i=>save(s,i));text(s,"[data-ov-status]","Three copies stored")}if(n===6){s.dataset.highlight="osd";s.dataset.zoom="next";part(s,"osd0",true,"#b91c1c")}if(repeat&&n>=1&&n<=5)later(()=>start(slide,0),1800)};
 if(matchMedia("(prefers-reduced-motion: reduce)").matches){finish(false);return}
 function flow(k,done){const g=q(s,'[data-ov-route="'+k+'"]');if(!g){done();return}clear(g);const ms=Number(g.dataset.ms);g.style.setProperty("--duration",ms+"ms");void g.getBoundingClientRect();g.dataset.running="true";const p=q(g,".ov-packet"),m=q(g,"animateMotion,[data-px-legacy-motion]");if(p&&m){p.setAttribute("visibility","visible");try{m.beginElement()}catch{p.setAttribute("visibility","hidden")}}later(()=>{clear(g);g.dataset.done="true";done()},ms)}
 function chain(a,end){if(!a.length){end?.();return}const [head,...rest]=a;flow(head[0],()=>{head[1]?.();later(()=>chain(rest,end),180)})}
 function focus(cat,zoom){s.dataset.highlight=cat;s.dataset.zoom=zoom||""}
 const show=[
 ()=>{["client","mon","mgr","osd"].forEach((cat,i)=>later(()=>{s.dataset.highlight=cat},i*440));later(finish,1950)},
 ()=>{focus("osd","storage");part(s,"osd0",true,"#b91c1c");chain([["local0",()=>{save(s,0);part(s,"osd0",false);part(s,"osd4",true,"#b91c1c")}],["local4",()=>save(s,4)]],()=>later(finish,750))},
 ()=>{focus("mon","mon");part(s,"mon0",true,"#d97706");chain([["monAB",()=>part(s,"mon1",true,"#d97706")],["monBC",()=>{part(s,"mon2",true,"#d97706");text(s,"[data-ov-map]","Cluster map ready")}],["map",()=>part(s,"client",true,"#d97706")]],()=>later(finish,650))},
 ()=>{focus("mgr");part(s,"mgr0",true,"#7c3aed");chain([["metric0",()=>text(s,"[data-ov-util]","42%")],["metric2",()=>metrics(s)]],()=>later(finish,650))},
 ()=>{focus("client");flow("order",()=>{part(s,"app");s.dataset.zoom="client";later(()=>chain([["app",()=>part(s,"volume")],["volume",()=>part(s,"client")]],()=>{s.dataset.zoom="";later(()=>chain([["map",()=>{part(s,"mon1",true,"#d97706");text(s,"[data-ov-status]","Map cached in client")}],["direct",()=>{part(s,"osd0");text(s,"[data-ov-status]","Client contacts osd.0 directly")}]],()=>later(finish,750)),850)}),800)})},
 ()=>{text(s,"[data-ov-status]","Cluster knowledge");chain([["map",()=>{part(s,"client");text(s,"[data-ov-status]","Direct client write")}],["direct",()=>{part(s,"osd0");s.dataset.zoom="storage"}],["local0",()=>{save(s,0);text(s,"[data-ov-status]","Primary coordinates copies")}],["rep2",()=>part(s,"osd2")],["local2",()=>save(s,2)],["rep4",()=>part(s,"osd4")],["local4",()=>{save(s,4);text(s,"[data-ov-status]","Three copies stored")}],["metric0",()=>{part(s,"mgr0",true,"#7c3aed");metrics(s)}]],()=>later(finish,650))},
 ()=>finish()
 ];
 later(show[n],delay)
}
Reveal.on("ready",e=>{if(!window.cephActiveScene)start(e.currentSlide||Reveal.getCurrentSlide())});Reveal.on("slidechanged",e=>{if(!window.cephActiveScene)start(e.currentSlide)});document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();else if(Reveal.isReady())start((window.cephActiveScene?.()||Reveal.getCurrentSlide()),300)});
window.CephOverviewFlow={start,stop};
})();