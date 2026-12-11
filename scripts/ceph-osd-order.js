/* Step-local, repeatable teaching demonstrations. Never clear persisted data
   between repetitions. Offstage and hidden documents cancel their own timers. */
(()=>{
"use strict";
let active=null,run=0,timers=new Set();
const q=(s,x)=>s.querySelector(x),qa=(s,x)=>[...s.querySelectorAll(x)];
const orders=[{id:1042,name:"Headphones",osd:0},{id:1043,name:"Keyboard",osd:2},{id:1044,name:"Mouse",osd:4}];
const inventory=new WeakMap();
function after(fn,ms){const id=setTimeout(()=>{timers.delete(id);fn()},ms);timers.add(id)}
function store(s,i,id){
 const arr=inventory.get(s);if(!arr)return;arr[i].add(id);
 const e=q(s,'[data-order-disk="'+i+'"]');if(!e)return;
 e.dataset.saved="true";const values=[...arr[i]].sort((a,b)=>a-b);
 q(e,".ord-saved").textContent=values.length===1?"#"+values[0]+" · "+orders.find(x=>x.id===values[0]).name:values.map(v=>"#"+v).join(" + ");
 e.classList.remove("ord-arrival");void e.getBoundingClientRect();e.classList.add("ord-arrival");
}
function resetInventory(s){inventory.set(s,Array.from({length:6},()=>new Set()));qa(s,"[data-order-disk]").forEach(e=>{e.dataset.saved="false";q(e,".ord-saved").textContent="";e.classList.remove("ord-arrival")})}
function seeded(s){orders.forEach(o=>store(s,o.osd,o.id))}
function activity(s,i,on,text=""){
 const e=q(s,'[data-order-osd="'+i+'"]');if(!e)return;
 e.classList.toggle("ord-active",on);const label=q(e,".ord-osd-state");if(label)label.textContent=text;
}
function clean(s){qa(s,".ord-route").forEach(e=>e.classList.remove("ord-on","ord-done"));qa(s,".ord-active").forEach(e=>e.classList.remove("ord-active"))}
function setOrder(s,o,db="Saving"){
 q(s,"[data-order-shop]").textContent="Order #"+o.id+" · "+o.name;
 q(s,"[data-order-db]").textContent=db+" #"+o.id;
 s.dataset.orderCurrent=String(o.id);
}
function final(s){
 const n=Number(s.dataset.orderScene);clean(s);
 if(n===0){setOrder(s,orders[0],"Order");["shop","client"].forEach(k=>q(s,'[data-order-route="'+k+'"]')?.classList.add("ord-done"))}
 if(n===1){[0,1].forEach(i=>{q(s,'[data-order-osd="'+i+'"]').classList.remove("ord-hidden");q(s,'[data-order-route="focus'+i+'"]')?.classList.add("ord-done")})}
 if(n===2||n>=4)seeded(s);
 if(n===3){store(s,0,1042);setOrder(s,orders[0],"Order");activity(s,0,false,"Local write");["focusShop","focusClient","focusNetwork","focusWrite"].forEach(k=>q(s,'[data-order-route="'+k+'"]')?.classList.add("ord-done"))}
 if(n===4)setOrder(s,orders[0],"Retrieved");
 if(n===5){[2,4].forEach(i=>store(s,i,1042));q(s,"[data-order-summary]").dataset.complete="true"}
}
function stop(){run++;timers.forEach(clearTimeout);timers.clear();if(active){clean(active);active.dataset.orderLive="false";active=null}}
function start(s,delay=780){
 stop();if(!s?.hasAttribute("data-order-scene"))return;active=s;s.dataset.orderLive="true";
 const n=Number(s.dataset.orderScene),id=++run,valid=()=>run===id&&active===s&&Reveal.getCurrentSlide()===s&&!document.hidden;
 resetInventory(s);clean(s);
 if(n>=4)seeded(s);
 if(n===1)[0,1].forEach(i=>q(s,'[data-order-osd="'+i+'"]').classList.add("ord-hidden"));
 if(n===5)q(s,"[data-order-summary]").dataset.complete="false";
 if(n!==1)setOrder(s,orders[0],n===4?"Reading":n===5?"Replicating":"Saving");
 if(matchMedia("(prefers-reduced-motion: reduce)").matches){final(s);return}
 const later=(fn,ms)=>after(()=>{if(valid())fn()},ms);
 function flow(k,ms,done){
  if(!valid())return;const g=q(s,'[data-order-route="'+k+'"]');if(!g){done();return}
  g.classList.remove("ord-done","ord-on");g.style.setProperty("--ord-duration",ms+"ms");
  void g.getBoundingClientRect();g.classList.add("ord-on");
  later(()=>{g.classList.remove("ord-on");g.classList.add("ord-done");done()},ms)
 }
 function chain(parts,done){if(!parts.length){done();return}const [first,...rest]=parts;flow(first[0],first[1],()=>{first[2]?.();chain(rest,done)})}
 function loop(fn,gap=650){later(fn,gap)}
 function overview(){clean(s);setOrder(s,orders[0],"Saving");chain([["shop",1700],["client",650]],()=>loop(overview,850))}
 function discover(){
  [0,1].forEach(i=>q(s,'[data-order-osd="'+i+'"]').classList.remove("ord-hidden"));
  function pulse(i){clean(s);activity(s,i,true);flow("focus"+i,1150,()=>{activity(s,i,false);loop(()=>pulse(1-i),450)})}
  pulse(0)
 }
 function writeOrder(index){
  const o=orders[index];clean(s);setOrder(s,o,"Saving");
  chain([["shop",1400],["client",550],["net"+o.osd,1500,()=>activity(s,o.osd,true)],["disk"+o.osd,850,()=>{store(s,o.osd,o.id);activity(s,o.osd,false);setOrder(s,o,"Local write")}]],()=>loop(()=>writeOrder((index+1)%orders.length),950))
 }
 function closeWrite(){
  clean(s);setOrder(s,orders[0],"Saving");
  chain([["focusShop",750],["focusClient",750],["focusNetwork",1300,()=>activity(s,0,true,"Receiving")],["focusWrite",1600,()=>{store(s,0,1042);activity(s,0,false,"Saved locally");setOrder(s,orders[0],"Local write")}]],()=>loop(closeWrite,1100))
 }
 function read(){
  clean(s);setOrder(s,orders[0],"Reading");
  chain([["shop",1400],["client",550],["request",1400,()=>activity(s,0,true)],["readDown",700],["readUp",700],["response",1400],["dbReturn",550],["shopReturn",1400,()=>{activity(s,0,false);setOrder(s,orders[0],"Retrieved")}]],()=>loop(read,1200))
 }
 function replicate(){
  clean(s);setOrder(s,orders[0],"Replicating");activity(s,0,true);
  chain([["rep2",1500,()=>activity(s,2,true)],["disk2",850,()=>{store(s,2,1042);activity(s,2,false)}],["rep4",1900,()=>activity(s,4,true)],["disk4",850,()=>{store(s,4,1042);activity(s,4,false)}]],()=>{activity(s,0,false);q(s,"[data-order-summary]").dataset.complete="true";loop(replicate,1300)})
 }
 later([overview,discover,()=>writeOrder(0),closeWrite,read,replicate][n],delay)
}
Reveal.on("ready",e=>start(e.currentSlide||Reveal.getCurrentSlide()));Reveal.on("slidechanged",e=>start(e.currentSlide));
document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();else if(Reveal.isReady())start(Reveal.getCurrentSlide(),300)});
window.CephOrderFlow={start,stop};
})();