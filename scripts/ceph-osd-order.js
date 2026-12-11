/* Same path-locked short dash stream as the Longhorn reference, with a
   small deterministic step-local sequence. No GSAP or manual playback menu. */
(()=>{
let active=null,run=0,timers=new Set();
const q=(s,x)=>s.querySelector(x),qa=(s,x)=>[...s.querySelectorAll(x)];
const later=(f,ms)=>{const t=setTimeout(()=>{timers.delete(t);f()},ms);timers.add(t)};
function save(s,i,on){const e=q(s,'[data-order-disk="'+i+'"]');if(e)e.dataset.saved=String(on)}
function activity(s,i,on,text=""){const e=q(s,'[data-order-osd="'+i+'"]');if(e){e.classList.toggle("ord-active",on);const status=q(e,".ord-osd-state");if(status)status.textContent=text}}
function clean(s){qa(s,".ord-route").forEach(e=>e.classList.remove("ord-on","ord-done"));qa(s,".ord-active").forEach(e=>e.classList.remove("ord-active"))}
function final(s){const n=Number(s.dataset.orderScene);clean(s);if(n===0){q(s,"[data-order-db]").textContent="Saving order #1042";q(s,'[data-order-route="shop"]')?.classList.add("ord-done")}if(n===1){[0,1].forEach(i=>{q(s,'[data-order-osd="'+i+'"]').classList.remove("ord-hidden");q(s,'[data-order-route="focus'+i+'"]')?.classList.add("ord-done")})}if(n===2){activity(s,0,true,"Receiving write");["client","network"].forEach(k=>q(s,'[data-order-route="'+k+'"]')?.classList.add("ord-done"))}if(n>=3)save(s,0,true);if(n===3){activity(s,0,false,"Ready");q(s,'[data-order-route="write"]')?.classList.add("ord-done")}if(n===4)q(s,"[data-order-db]").textContent="Order #1042 retrieved";if(n===5){[2,4].forEach(i=>save(s,i,true));q(s,"[data-order-summary]").dataset.complete="true"}}
function stop(){run++;timers.forEach(clearTimeout);timers.clear();if(active){final(active);active=null}}
function start(s,delay=780){
 stop();if(!s?.hasAttribute("data-order-scene"))return;active=s;const n=Number(s.dataset.orderScene),id=++run,valid=()=>run===id&&active===s&&Reveal.getCurrentSlide()===s&&!document.hidden;
 clean(s);[0,1,2,3,4,5].forEach(i=>save(s,i,n>=4&&i===0));
 if(n===0)q(s,"[data-order-db]").textContent="Save order #1042";
 if(n===1)[0,1].forEach(i=>q(s,'[data-order-osd="'+i+'"]').classList.add("ord-hidden"));
 if(n===3)activity(s,0,true,"Receiving write");
 if(n===4)q(s,"[data-order-db]").textContent="Read order #1042";
 if(n===5)q(s,"[data-order-summary]").dataset.complete="false";
 if(matchMedia("(prefers-reduced-motion: reduce)").matches){final(s);return}
 const after=(fn,ms)=>later(()=>{if(valid())fn()},ms);
 function flow(k,ms,done){if(!valid())return;const g=q(s,'[data-order-route="'+k+'"]');if(!g){done();return}g.classList.remove("ord-done","ord-on");g.style.setProperty("--ord-duration",ms+"ms");void g.getBoundingClientRect();g.classList.add("ord-on");after(()=>{g.classList.remove("ord-on");g.classList.add("ord-done");done()},ms)}
 after(()=>{
 if(n===0)flow("shop",1450,()=>final(s));
 if(n===1){q(s,'[data-order-osd="0"]').classList.remove("ord-hidden");after(()=>flow("focus0",650,()=>{q(s,'[data-order-osd="1"]').classList.remove("ord-hidden");after(()=>flow("focus1",650,()=>final(s)),250)}),250)}
 if(n===2)flow("client",500,()=>flow("network",1800,()=>final(s)));
 if(n===3)flow("write",1800,()=>final(s));
 if(n===4)flow("request",1600,()=>{activity(s,0,true);flow("readDown",600,()=>flow("readUp",600,()=>flow("response",1600,()=>flow("dbReturn",500,()=>final(s)))))});
 if(n===5){let left=2;[2,4].forEach(i=>flow("rep"+i,i===2?1500:2000,()=>{activity(s,i,true);flow("local"+i,700,()=>{save(s,i,true);activity(s,i,false);if(--left===0)final(s)})}))}
 },delay)
}
Reveal.on("ready",e=>start(e.currentSlide||Reveal.getCurrentSlide()));Reveal.on("slidechanged",e=>start(e.currentSlide));
document.addEventListener("visibilitychange",()=>{if(document.hidden)stop()});
window.CephOrderFlow={start,stop};
})();