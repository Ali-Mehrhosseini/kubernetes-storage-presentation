/* One-shot semantic transfers: completion follows actual SVG motion. */
(()=>{
 let active=null,timer=0,finishTimer=0,epoch=0;
 function stop(){epoch++;clearTimeout(timer);clearTimeout(finishTimer);if(!active)return;active.dataset.flow="settled";active.querySelectorAll(".obj-flight").forEach(g=>g.setAttribute("visibility","hidden"));active.querySelectorAll("animateMotion").forEach(m=>{try{m.endElement()}catch{}});active=null}
 function start(s,delay=850){
  stop();const stage=s?.querySelector("[data-object-stage]");if(!stage)return;
  const step=Number(stage.dataset.objectStep);if(step<2)return;active=stage;
  stage.querySelectorAll(".arrived").forEach(e=>e.classList.remove("arrived"));
  if(matchMedia("(prefers-reduced-motion: reduce)").matches){stage.dataset.flow="settled";return}
  const run=++epoch;
  if(step===3)stage.dataset.flow="preparing";
  timer=setTimeout(()=>{if(epoch!==run||Reveal.getCurrentSlide()!==s)return;stage.dataset.flow="running";
   if(step===3){stage.querySelectorAll("animateMotion").forEach(m=>{const dest=m.dataset.copyMotion,g=m.closest(".obj-flight");g.setAttribute("visibility","visible");const arrive=()=>{if(epoch!==run)return;g.setAttribute("visibility","hidden");stage.querySelector('[data-copy="'+dest+'"]')?.classList.add("arrived");stage.querySelector('[data-role="'+dest+'"]')?.classList.add("arrived");stage.querySelector('[data-obj-slot="'+dest+'"]')?.classList.add("arrived")};m.addEventListener("endEvent",arrive,{once:true});try{m.beginElement()}catch{arrive()}})}
   finishTimer=setTimeout(()=>{if(epoch!==run)return;stage.querySelectorAll(".obj-flight").forEach(g=>g.setAttribute("visibility","hidden"));stage.dataset.flow="settled"},2250);
  },delay);
 }
 window.CephObjectFlow={start,stop};
 Reveal.on("ready",e=>start(e.currentSlide||Reveal.getCurrentSlide()));Reveal.on("slidechanged",e=>start(e.currentSlide));
 document.addEventListener("click",e=>{if(e.target.closest("[data-obj-replay]")){e.preventDefault();e.stopPropagation();start(Reveal.getCurrentSlide(),0)}});
 document.addEventListener("visibilitychange",()=>{if(document.hidden)stop()});
})();
