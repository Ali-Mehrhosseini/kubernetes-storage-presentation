
(()=>{"use strict";
/* Shared, non-space-consuming presenter chrome. Study mode retains its visible controls. */
function attach(root,{regions=[],onReveal=()=>{},delay=2200}={}){
 let visible=false,timer=0,hover=new Set(),locked=false;
 const held=()=>locked||hover.size>0||regions.some(el=>el.contains(document.activeElement));
 function hide(){clearTimeout(timer);if(held())return;visible=false;root.classList.remove("chrome-visible")}
 function schedule(){clearTimeout(timer);if(!held())timer=setTimeout(hide,delay)}
 function show(notify=true){visible=true;root.classList.add("chrome-visible");schedule();if(notify)onReveal()}
 function toggle(){if(visible){locked=false;hide()}else show()}
 for(const el of regions){el.addEventListener("pointerenter",()=>{hover.add(el);show(false)});el.addEventListener("pointerleave",()=>{hover.delete(el);schedule()});el.addEventListener("focusin",()=>show(false));el.addEventListener("focusout",()=>setTimeout(schedule,0))}
 root.addEventListener("pointermove",e=>{const b=root.getBoundingClientRect();const edge=Math.min(48,b.height*.11);if(e.clientY-b.top<=edge||b.bottom-e.clientY<=edge||b.right-e.clientX<=24)show()},{passive:true});
 root.addEventListener("pointerdown",e=>{if(e.pointerType==="touch")show()},{passive:true});
 root.addEventListener("focusin",e=>{if(regions.some(el=>el.contains(e.target)))show(false)});
 root.classList.add("chrome-ready");return {show,hide,toggle,isVisible:()=>visible,setLocked(v){locked=v;if(v)show();else schedule()}};
}
window.StorageChrome={attach};
})();
