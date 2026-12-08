
(()=>{"use strict";
function attach(stage){
 if(stage.dataset.chromeMounted)return;stage.dataset.chromeMounted="1";
 const edge=document.createElement("button");edge.type="button";edge.className="control-edge";edge.title="Show controls (C)";edge.setAttribute("aria-label",edge.title);edge.innerHTML=window.StorageIcons("chevron-up")||window.StorageIcons("chevron-down");if(!edge.querySelector("path"))edge.innerHTML=window.StorageIcons("chevron-down");stage.append(edge);
 let timer=0,locked=false;
 const set=v=>{stage.dataset.controls=v?"shown":"hidden";edge.setAttribute("aria-pressed",String(v));};
 function protectedFocus(){const a=document.activeElement;return !!a?.closest?.(".arch-tools,.presentation-footer,.arch-explanation-head,.topic-select,.labcontrols")&&stage.contains(a)}
 function clear(){if(timer)clearTimeout(timer);timer=0}
 function hide(){clear();if(locked||protectedFocus())return;set(false)}
 function show(delay=2000){set(true);clear();if(!locked)timer=setTimeout(hide,delay)}
 function toggle(){locked=!locked;if(locked){clear();set(true)}else{clear();set(false)}}
 edge.addEventListener("click",()=>{if(locked){locked=false;hide()}else show(3500)});
 stage.addEventListener("pointermove",e=>{const b=stage.getBoundingClientRect();const y=(e.clientY-b.top)/Math.max(1,b.height);if(y<.12||y>.86)show();});
 stage.addEventListener("pointerdown",e=>{if(e.pointerType==="touch"||e.target.closest?.("button,a,select,input"))show(3500)});
 stage.addEventListener("focusin",()=>show());stage.addEventListener("focusout",()=>{clear();if(!locked)timer=setTimeout(hide,1500)});
 document.addEventListener("fullscreenchange",()=>{locked=false;show()});
 addEventListener("keydown",e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.target?.closest?.("input,select,textarea,[contenteditable]"))return;if(e.key.toLowerCase()==="c"){e.preventDefault();toggle()}else if(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","PageUp","PageDown","Home"," "].includes(e.key))show(1300)});
 // Keep navigation and toolbar available on first entry, then hide after inactivity.
 show(1800);
}
window.StorageChrome={attach};
})();
