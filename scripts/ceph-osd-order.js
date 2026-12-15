/* Five step OSD teaching loop. The diagram is an illustrative local-I/O
   example, not a distributed write acknowledgement or actual order placement. */
(()=>{
"use strict";
let active=null,epoch=0,timers=new Set();
const q=(s,x)=>s.querySelector(x),qa=(s,x)=>[...s.querySelectorAll(x)];
const orders=[{id:1042,name:"Headphones",osd:0},{id:1043,name:"Keyboard",osd:2},{id:1044,name:"Mouse",osd:4}];
function setOrder(s,o,db="Order"){
 const shop=q(s,"[data-order-shop]"),mysql=q(s,"[data-order-db]"),n=Number(s.dataset.orderScene);
 if(shop)shop.textContent="Order #"+o.id+" · "+o.name;
 if(mysql)mysql.textContent=n===0?"Order #1042 · MySQL":db==="Returned ✓"?"Order #"+o.id+" Returned ✓":db==="Saved locally"?"Order #"+o.id+" · MySQL":db+" #"+o.id;
 s.dataset.orderCurrent=String(o.id);
 const phase=q(s,"[data-order-phase]");if(phase){phase.dataset.complete=String(db==="Returned ✓"||db==="Saved locally");phase.textContent=db==="Returned ✓"?"Order returned ✓":db==="Saved locally"?"Saved on Disk 1 ✓":db==="Reading"?"Requesting order #1042":"Sending order #1042";}
}
function stored(s,i,flash=false){
 const e=q(s,'[data-order-disk="'+i+'"]');if(!e)return;
 const o=orders.find(o=>o.osd===i);if(!o)return;
 e.dataset.saved="true";const n=Number(s.dataset.orderScene);
 q(e,".ord-saved").textContent="#"+o.id+" · "+o.name+(i===0&&(n===1||n===2)&&flash?" ✓":"");
 if(i===0&&n===2&&flash)e.dataset.committed="true";
 if(flash){e.classList.remove("ord-arrival");void e.getBoundingClientRect();e.classList.add("ord-arrival")}
}
function activity(s,i,on,text=""){
 const e=q(s,'[data-order-osd="'+i+'"]');if(!e)return;
 e.classList.toggle("ord-active",on);const label=q(e,".ord-osd-state");if(label)label.textContent=text;const phase=q(s,"[data-order-phase]");if(phase&&on){phase.dataset.complete="false";phase.textContent=text==="Writing"?"OSD received the write":text==="Reading"?"OSD reads Disk 1":text;}
}
function stopPacket(g){
 const packet=q(g,".ord-motion-packet");if(!packet)return;
 packet.setAttribute("visibility","hidden");
 try{q(packet,"animateMotion,[data-px-legacy-motion]")?.endElement()}catch{}
}
function clean(s,rails=false){
 qa(s,".ord-route").forEach(e=>{stopPacket(e);e.classList.remove("ord-on");e.classList.toggle("ord-done",rails&&e.dataset.orderRoute!=="readDown"&&e.dataset.orderRoute!=="readUp"&&e.dataset.orderRoute!=="response"&&e.dataset.orderRoute!=="dbReturn"&&e.dataset.orderRoute!=="shopReturn"&&e.dataset.orderRoute!=="request")});
 qa(s,".ord-active").forEach(e=>e.classList.remove("ord-active"));
}
function stop(){epoch++;timers.forEach(clearTimeout);timers.clear();if(active){clean(active);active.dataset.orderLive="false";active=null}}
function start(s,delay=780){
 stop();if(!s?.hasAttribute("data-order-scene"))return;
 active=s;s.dataset.orderLive="true";const n=Number(s.dataset.orderScene),id=++epoch;
 const valid=()=>id===epoch&&active===s&&(window.cephActiveScene?.()||Reveal.getCurrentSlide())===s&&!document.hidden;
 const later=(fn,ms)=>{const t=setTimeout(()=>{timers.delete(t);if(valid())fn()},ms);timers.add(t)};
 orders.forEach(o=>stored(s,o.osd));setOrder(s,orders[0],n===3?"Read":"Order");
 clean(s,true);
 function flow(k,ms,done){
  if(!valid())return;const g=q(s,'[data-order-route="'+k+'"]');if(!g){done();return}
  g.classList.remove("ord-on");g.style.setProperty("--ord-duration",ms+"ms");
  void g.getBoundingClientRect();g.classList.add("ord-on");
  const packet=q(g,".ord-motion-packet"),motion=packet&&q(packet,"animateMotion,[data-px-legacy-motion]");
  if(motion){motion.setAttribute("dur",ms+"ms");packet.setAttribute("visibility","visible");try{motion.beginElement()}catch{packet.setAttribute("visibility","hidden")}}
  later(()=>{stopPacket(g);g.classList.remove("ord-on");g.classList.add("ord-done");done()},ms);
 }
 function chain(parts,done){if(!parts.length){done();return}const [first,...rest]=parts;flow(first[0],first[1],()=>{first[2]?.();chain(rest,done)})}
 function cycle(fn,gap=650){later(fn,gap)}
 function write(o,done){
  clean(s,true);setOrder(s,o,"Saving");
  chain([["shop",800],["client",500],["net"+o.osd,1200,()=>activity(s,o.osd,true,"Writing")],["disk"+o.osd,800,()=>{stored(s,o.osd,true);activity(s,o.osd,false);setOrder(s,o,"Saved locally")}]],done)
 }
 function read(done){
  clean(s,true);setOrder(s,orders[0],"Reading");
  chain([["shop",800],["client",500],["request",1000,()=>activity(s,0,true,"Reading")],["readDown",650,()=>{const p=q(s,"[data-order-phase]");if(p)p.textContent="Reading stored bytes";}],["readUp",650,()=>{const p=q(s,"[data-order-phase]");if(p)p.textContent="Returning a copy";}],["response",1000],["dbReturn",500],["shopReturn",800,()=>{activity(s,0,false);setOrder(s,orders[0],"Returned ✓")}]],done)
 }
 function overview(){write(orders[0],()=>cycle(overview,800))}
 function discover(){
  clean(s,true);
  function pulse(i){activity(s,i,true,"I/O");flow("focus"+i,i===0?1250:1450,()=>{if(i===0)stored(s,0,true);activity(s,i,false);cycle(()=>pulse(i),150)})}
  pulse(0);later(()=>pulse(1),240)
 }
 function writeFocus(){write(orders[0],()=>cycle(writeFocus,350))}
 function readFocus(){read(()=>cycle(readFocus,350))}
 function summary(i=0){
  write(orders[i],()=>{if(i===2)cycle(()=>read(()=>cycle(()=>summary(0),1000)),600);else cycle(()=>summary(i+1),650)})
 }
 if(matchMedia("(prefers-reduced-motion: reduce)").matches){setOrder(s,orders[0],n===3?"Returned ✓":n===2?"Saved locally":"Order");return}
 later([overview,discover,writeFocus,readFocus,summary][n],delay)
}
Reveal.on("ready",e=>{if(!window.cephActiveScene)start(e.currentSlide||Reveal.getCurrentSlide())});Reveal.on("slidechanged",e=>{if(!window.cephActiveScene)start(e.currentSlide)});
document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();else if(Reveal.isReady())start((window.cephActiveScene?.()||Reveal.getCurrentSlide()),300)});
window.CephOrderFlow={start,stop};
})();