/* Step-local animation, deterministic restart and no automatic step advance. */
(()=>{
"use strict";
let active=null,epoch=0,timers=new Set(),offset=6;
const q=(s,x)=>s.querySelector(x),qa=(s,x)=>[...s.querySelectorAll(x)];
const text=(s,sel,value)=>{const e=q(s,sel);if(e)e.textContent=value};
const mapping=o=>({index:Math.floor(o/4),within:o%4,lengthKiB:4});
function highlight(s,k,on=true,color="#2563eb"){const e=q(s,'[data-cc-part="'+k+'"]');if(e){e.dataset.ccActive=String(on);e.style.setProperty("--active",color)}}
function clear(g){g.dataset.running="false";q(g,".cc-packet")?.setAttribute("visibility","hidden");try{q(g,"animateMotion")?.endElement()}catch{}}
function stop(){epoch++;timers.forEach(clearTimeout);timers.clear();if(active){qa(active,".cc-route").forEach(clear);qa(active,"[data-cc-part]").forEach(e=>e.dataset.ccActive="false");active.dataset.live="false";active=null}}
function applyMapping(s,o){
 const m=mapping(o);qa(s,"[data-cc-offset]").forEach(e=>e.setAttribute("aria-pressed",String(Number(e.dataset.ccOffset)===o)));
 qa(s,"[data-cc-region]").forEach(e=>e.dataset.selected=String(Number(e.dataset.ccRegion)===m.index));
 text(s,"[data-cc-selection]","Object "+m.index+" selected · "+o+" MiB");
 text(s,"[data-cc-object]","Object "+m.index+" · 4 MiB address space");
 text(s,"[data-cc-in]","Offset "+o+" MiB");text(s,"[data-cc-out]","Object "+m.index);text(s,"[data-cc-out-offset]","Object offset "+m.within+" MiB");
 const mark=q(s,"[data-cc-marker]");if(mark)mark.style.left=(m.within/4*100)+"%";
 for(const [k,d] of [["seek","M40 190H"+(40+o*60)],["inner","M40 306H"+(40+m.within*180)]]){
 const g=q(s,'[data-cc-route="'+k+'"]');if(g)qa(g,"path").forEach(e=>e.setAttribute("d",d))}
}
function operation(s,k,title,detail){const tile=q(s,"[data-cc-operation]");if(tile)tile.dataset.kind=k;text(s,"[data-cc-kind]",k);text(s,"[data-cc-op-title]",title);text(s,"[data-cc-op-detail]",detail)}
function finish(s,n){
 if(n===0){highlight(s,"volume");[0,2,4].forEach(i=>highlight(s,"disk"+i,true,"#94a3b8"))}
 if(n===1)highlight(s,"rbd");
 if(n===2){operation(s,"BLOCK WRITE","Offset 6 MiB","Length 4 KiB · received by RBD");highlight(s,"rbd")}
 if(n===3)applyMapping(s,offset);
 if(n===4){text(s,"[data-cc-map]","Selected primary: osd.0");text(s,"[data-cc-client-map]","Map cached · Object 1 → osd.0");const e=q(s,"[data-cc-knowledge]");if(e)e.dataset.ready="true";highlight(s,"osd0")}
 if(n>=5){const e=q(s,"[data-cc-stored]");if(e)e.dataset.ccStored="true"}
 if(n===6)highlight(s,"app");
 if(n===7)highlight(s,"rbd");
}
function start(slide,delay=800){
 stop();const s=slide?.querySelector("[data-client-stage]");if(!s)return;active=s;s.dataset.live="true";
 const n=Number(s.dataset.clientStage),id=++epoch,valid=()=>epoch===id&&active===s&&Reveal.getCurrentSlide()===slide&&!document.hidden;
 const later=(fn,ms)=>{const t=setTimeout(()=>{timers.delete(t);if(valid())fn()},ms);timers.add(t)};
 qa(s,".cc-route").forEach(g=>{clear(g);g.dataset.done="false"});
 qa(s,"[data-cc-part]").forEach(e=>e.dataset.ccActive="false");
 if(n===3)applyMapping(s,offset);
 if(n===4){text(s,"[data-cc-map]","Requesting cluster information");text(s,"[data-cc-client-map]","Object mapping · Cluster knowledge");const e=q(s,"[data-cc-knowledge]");if(e)e.dataset.ready="false"}
 if(n===5){const e=q(s,"[data-cc-stored]");if(e)e.dataset.ccStored="false"}
 if(n===2)operation(s,"APPLICATION WRITE","Order #1042","Database record · Headphones");
 if(n===1)for(const k of ["fs","volume","rbd"]){const e=q(s,'[data-cc-part="'+k+'"]');if(e)e.style.opacity="0"}
 if(matchMedia("(prefers-reduced-motion: reduce)").matches){qa(s,"[data-cc-part]").forEach(e=>e.style.opacity="");finish(s,n);return}
 function flow(k,done){
  const g=q(s,'[data-cc-route="'+k+'"]');if(!g){done();return}
  clear(g);const ms=Number(g.dataset.ms);g.style.setProperty("--duration",ms+"ms");void g.getBoundingClientRect();g.dataset.running="true";
  const p=q(g,".cc-packet"),m=q(g,"animateMotion");if(p&&m){p.setAttribute("visibility","visible");try{m.beginElement()}catch{p.setAttribute("visibility","hidden")}}
  later(()=>{clear(g);g.dataset.done="true";done()},ms)
 }
 function chain(steps,done){if(!steps.length){done?.();return}const [first,...rest]=steps;flow(first[0],()=>{first[1]?.();later(()=>chain(rest,done),160)})}
 const run=[
 ()=>chain([["order",()=>highlight(s,"app")],["write",()=>{highlight(s,"app",false);highlight(s,"volume")}]],()=>finish(s,n)),
 ()=>{["fs","volume","rbd"].forEach((k,i)=>later(()=>{const e=q(s,'[data-cc-part="'+k+'"]');if(e){e.style.transition="opacity .35s";e.style.opacity="1"}highlight(s,k);if(i>0)highlight(s,["fs","volume"][i-1],false)},i*600));},
 ()=>chain([["file",()=>{highlight(s,"fs");operation(s,"FILESYSTEM WRITE","File write","Map file bytes to device blocks")}],["block",()=>{highlight(s,"fs",false);highlight(s,"volume");operation(s,"BLOCK WRITE","Offset 6 MiB","Length 4 KiB")}],["kernel",()=>{highlight(s,"volume",false);finish(s,n)}]]),
 ()=>{qa(s,"[data-cc-region]").forEach(e=>e.dataset.selected="false");flow("seek",()=>{applyMapping(s,offset);flow("inner",()=>finish(s,n))})},
 ()=>chain([["monReq",()=>highlight(s,"mon",true,"#d97706")],["map",()=>{highlight(s,"mon",false);highlight(s,"rbd",true,"#d97706");text(s,"[data-cc-map]","Calculating destination…");text(s,"[data-cc-client-map]","Cluster map cached · calculating…");q(s,"[data-cc-knowledge]").dataset.ready="true"}]],()=>later(()=>finish(s,n),650)),
 ()=>chain([["map",()=>highlight(s,"rbd",true,"#d97706")],["data",()=>{highlight(s,"rbd",false);highlight(s,"osd0")}],["disk",()=>{highlight(s,"osd0",false);highlight(s,"disk0",true,"#16a34a");finish(s,n)}]]),
 ()=>chain([["r1",()=>highlight(s,"fs",true,"#7c3aed")],["r2",()=>{highlight(s,"fs",false);highlight(s,"volume",true,"#7c3aed")}],["r3",()=>{highlight(s,"volume",false);highlight(s,"rbd",true,"#7c3aed")}],["read",()=>{highlight(s,"rbd",false);highlight(s,"osd0",true,"#7c3aed")}],["readDisk",()=>highlight(s,"disk0",true,"#7c3aed")],["returnDisk",()=>highlight(s,"disk0",false)],["return",()=>{highlight(s,"osd0",false);highlight(s,"rbd")}],["u3",()=>{highlight(s,"rbd",false);highlight(s,"volume")}],["u2",()=>{highlight(s,"volume",false);highlight(s,"fs")}],["u1",()=>{highlight(s,"fs",false);finish(s,n)}]]),
 ()=>{highlight(s,"app");later(()=>{highlight(s,"app",false);highlight(s,"rbd");chain([["monReq",()=>highlight(s,"mon",true,"#d97706")],["map",()=>highlight(s,"mon",false)],["data",()=>highlight(s,"osd0")],["disk",()=>{highlight(s,"osd0",false);finish(s,n)}]])},850)}
 ];
 later(run[n],delay);
}
document.addEventListener("click",e=>{const b=e.target.closest?.("[data-cc-offset]");if(!b)return;const s=b.closest("section");if(s!==Reveal.getCurrentSlide())return;offset=Number(b.dataset.ccOffset);start(s,0)});
Reveal.on("ready",e=>start(e.currentSlide||Reveal.getCurrentSlide()));Reveal.on("slidechanged",e=>start(e.currentSlide));document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();else if(Reveal.isReady())start(Reveal.getCurrentSlide(),300)});
window.CephClientFlow={start,stop,mapping};
})();