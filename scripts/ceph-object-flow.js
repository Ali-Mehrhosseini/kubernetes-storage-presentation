/* Object lesson: placement lookup, local persistence, replication and confirmation.
   The serialized animation is for teaching, not a required commit order. */
(()=>{
"use strict";
let active=null,epoch=0,timers=new Set();
const q=(s,x)=>s.querySelector(x),qa=(s,x)=>[...s.querySelectorAll(x)];
const colors=["#2563eb","#7c3aed","#b45309"],letters=["A","B","C"],sets=[[0,1,2],[1,2,0],[2,0,1]],disks=[1,3,5];
function clearRoute(g){
 g.dataset.running="false";const p=q(g,".oc-packet");if(p)p.setAttribute("visibility","hidden");
 try{q(g,"animateMotion")?.endElement()}catch{}
}
function phase(s,text){const e=q(s,"[data-oc-phase]");if(e)e.textContent=text}
function count(s,n){const e=q(s,"[data-oc-count]");if(e)e.textContent=n+" / 3 objects confirmed"}
function role(s,i,text){
 const e=q(s,'[data-oc-osd="'+(i*2)+'"]');if(e){const label=q(e,"small");if(label)label.textContent=text}
}
function select(s,i,on){
 const m=q(s,'[data-oc-map="'+i+'"]'),source=q(s,'[data-oc-source="'+i+'"]'),osd=q(s,'[data-oc-osd="'+(i*2)+'"]');
 if(m)m.dataset.selected=String(on);if(source)source.dataset.selected=String(on);
 if(osd){osd.dataset.selected=String(on);osd.style.setProperty("--active-color",colors[i])}
}
function osd(s,i,on,c){const e=q(s,'[data-oc-osd="'+(i*2)+'"]');if(e){e.dataset.receiving=String(on);e.style.setProperty("--active-color",c)}}
function saved(s,kind,key,destination,flash=false){
 const e=q(s,'[data-oc-'+kind+'="'+key+'"]');if(!e)return;
 e.dataset.saved="true";
 if(flash){const disk=q(s,'[data-oc-disk="'+(destination*2)+'"]');if(disk){disk.dataset.arrival="false";void disk.offsetWidth;disk.dataset.arrival="true"}}
}
function settle(s){
 qa(s,".oc-route").forEach(clearRoute);qa(s,"[data-oc-osd]").forEach(e=>{e.dataset.receiving="false";e.dataset.selected="false"});
 qa(s,"[data-oc-source]").forEach(e=>{e.dataset.dispatched="false";e.dataset.selected="false"});
 qa(s,"[data-oc-map]").forEach(e=>e.dataset.selected="false");
}
function finish(s,n){
 settle(s);
 if(n>=2)[0,1,2].forEach(i=>role(s,i,"Primary for "+letters[i]));
 if(n>=3)[0,1,2].forEach(i=>saved(s,"primary",i,i));
 if(n===4){[0,1,2].forEach(i=>sets[i].slice(1).forEach(j=>saved(s,"copy",i+"-"+j,j)));count(s,3);phase(s,"All three objects · confirmed")}
 else if(n===3)phase(s,"Three primary copies stored");
}
function stop(){epoch++;timers.forEach(clearTimeout);timers.clear();if(active){finish(active,Number(active.dataset.objectStep));active.dataset.live="false";active=null}}
function start(slide,delay=850){
 stop();const s=slide?.querySelector("[data-object-stage].obj-cluster-stage");if(!s)return;
 active=s;s.dataset.live="true";const n=Number(s.dataset.objectStep),id=++epoch,confirmed=new Set();
 qa(s,".oc-stored").forEach(e=>e.dataset.saved="false");
 if(n>=2)[0,1,2].forEach(i=>role(s,i,"Primary for "+letters[i]));
 if(n===4){[0,1,2].forEach(i=>saved(s,"primary",i,i));count(s,0);phase(s,"Primary copies stored · ready to replicate")}
 if(n===3)phase(s,"Waiting for Object A");
 if(matchMedia("(prefers-reduced-motion: reduce)").matches){finish(s,n);return}
 const valid=()=>id===epoch&&active===s&&Reveal.getCurrentSlide()===slide&&!document.hidden;
 const later=(fn,ms)=>{const t=setTimeout(()=>{timers.delete(t);if(valid())fn()},ms);timers.add(t)};
 function flow(k,done){
  const g=q(s,'[data-oc-route="'+k+'"]');if(!g){done();return}
  clearRoute(g);const ms=Number(g.dataset.duration);g.style.setProperty("--duration",ms+"ms");void g.getBoundingClientRect();
  g.dataset.running="true";const p=q(g,".oc-packet"),m=q(g,"animateMotion");
  if(p&&m){p.setAttribute("visibility","visible");try{m.beginElement()}catch{p.setAttribute("visibility","hidden")}}
  later(()=>{clearRoute(g);done()},ms)
 }
 function overview(){flow("input",()=>flow("block",()=>later(overview,800)))}
 function placement(i){
  [0,1,2].forEach(j=>select(s,j,j===i));
  later(()=>{select(s,i,false);placement((i+1)%3)},1600)
 }
 function send(i){
  const source=q(s,'[data-oc-source="'+i+'"]');if(source)source.dataset.dispatched="true";
  phase(s,"Object "+letters[i]+" → primary osd."+(2*i));
  flow("send"+i,()=>{osd(s,i,true,colors[i]);phase(s,"osd."+(2*i)+" → Disk "+disks[i]);flow("write"+i,()=>{
   saved(s,"primary",i,i,true);osd(s,i,false,colors[i]);phase(s,"Object "+letters[i]+" · primary copy stored");
   if(i<2)later(()=>send(i+1),650);else later(()=>{qa(s,"[data-oc-source]").forEach(e=>e.dataset.dispatched="false");send(0)},1600)
  })})
 }
 function replicate(i){
  const l=letters[i],targets=sets[i].slice(1);
  [0,1,2].forEach(j=>{role(s,j,(j===i?"Primary for ":"Replica for ")+l);osd(s,j,false,colors[i])});
  osd(s,i,true,colors[i]);phase(s,"Object "+l+" · primary copy stored");
  function copy(k){
   const j=targets[k];
   phase(s,"Copy "+l+" → osd."+(2*j));
   flow("rep"+i+"-"+j,()=>{osd(s,j,true,colors[i]);phase(s,"Replica "+l+" → Disk "+disks[j]);
    flow("save"+i+"-"+j,()=>{saved(s,"copy",i+"-"+j,j,true);osd(s,j,false,colors[i]);
     if(k===0)later(()=>copy(1),450);
     else{phase(s,"Object "+l+" · all 3 copies stored");later(()=>flow("ack"+i,()=>{
      osd(s,i,false,colors[i]);confirmed.add(i);count(s,confirmed.size);phase(s,"Object "+l+" · write confirmed ✓");
      later(()=>replicate((i+1)%3),i===2?1800:950)
     }),550)}
    })
   })
  }
  later(()=>copy(0),950)
 }
 later(n<2?overview:n===2?()=>placement(0):n===3?()=>send(0):()=>replicate(0),delay)
}
window.CephObjectFlow={start,stop};
Reveal.on("ready",e=>start(e.currentSlide||Reveal.getCurrentSlide()));Reveal.on("slidechanged",e=>start(e.currentSlide));
document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();else if(Reveal.isReady())start(Reveal.getCurrentSlide(),300)});
})();
