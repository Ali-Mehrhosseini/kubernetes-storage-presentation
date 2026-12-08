
(()=>{"use strict";
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const glyphs={
 "zoom-in":'<circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35M11 8v6M8 11h6"/>',
 "zoom-out":'<circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35M8 11h6"/>',
 "scan":'<path d="M4 7V4h3m10 0h3v3m0 10v3h-3M7 20H4v-3"/><rect x="8" y="8" width="8" height="8" rx="1"/>',
 "panel-bottom":'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 15h18"/>',
 "book-open":'<path d="M12 7v14M3 18V5a1 1 0 0 1 1-1h4a4 4 0 0 1 4 4 4 4 0 0 1 4-4h4a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-5a3 3 0 0 0-3 2 3 3 0 0 0-3-2H4a1 1 0 0 1-1-1Z"/>',
 "hand":'<path d="M18 11V7a2 2 0 0 0-4 0v3-6a2 2 0 0 0-4 0v6-3a2 2 0 0 0-4 0v9l-1-1a2 2 0 0 0-3 2l4 4h11a4 4 0 0 0 4-4v-4a2 2 0 0 0-3-2Z"/>',
 "expand":'<path d="M8 3H5a2 2 0 0 0-2 2v3m13-5h3a2 2 0 0 1 2 2v3m-5 13h3a2 2 0 0 0 2-2v-3M8 21H5a2 2 0 0 1-2-2v-3"/>'
};
function icon(name){return glyphs[name]?'<svg class="lucide-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+glyphs[name]+'</svg>':window.StorageIcons(name)}
function button(action,name,label){return '<button type="button" class="arch-btn" data-arch="'+action+'" aria-label="'+label+'" title="'+label+'">'+icon(name)+'</button>'}
function readRatio(){return null} // Automatic by default; manual adjustment is scoped to the current slide.
function attach(stage){
 if(stage.dataset.archMounted)return;stage.dataset.archMounted="1";
 const host=stage.querySelector(".labdiagram"),note=stage.querySelector(".note"),viewport=stage.closest(".deck-viewport");
 if(!host||!note||!viewport)return;
 const split=document.createElement("div");split.className="arch-split";
 const diagramPane=document.createElement("div");diagramPane.className="arch-pane";
 const bar=document.createElement("div");bar.className="arch-tools";bar.setAttribute("role","toolbar");bar.setAttribute("aria-label","Architecture view controls");
 bar.innerHTML='<span class="arch-kicker">'+icon("network")+' ARCHITECTURE</span><span class="arch-tool-spacer"></span>'+button("out","zoom-out","Zoom out (−)")+'<output class="arch-zoom" aria-live="polite">100%</output>'+button("in","zoom-in","Zoom in (+)")+button("reset","rotate-ccw","Reset zoom (0)")+button("fit","scan","Fit diagram to view (Z)")+button("auto","panel-bottom","Automatic panel sizing (A)")+button("pan","hand","Toggle drag to pan")+'<i class="arch-separator"></i>'+button("explain","book-open","Study / explanation (E)")+button("collapse","panel-bottom","Toggle explanation panel")+button("max","maximize","Maximize architecture")+button("full","expand","Fullscreen architecture");
 const divider=document.createElement("div");divider.className="arch-divider";divider.tabIndex=0;divider.setAttribute("role","separator");divider.setAttribute("aria-orientation","horizontal");divider.setAttribute("aria-label","Resize architecture and explanation panels");divider.setAttribute("aria-valuemin","35");divider.setAttribute("aria-valuemax","90");divider.innerHTML='<span></span>';divider.title="Drag to resize; double-click for automatic sizing";
 const panel=document.createElement("div");panel.className="arch-explanation";panel.setAttribute("aria-label","Technical explanation");panel.setAttribute("role","region");panel.tabIndex=-1;
 const panelBar=document.createElement("div");panelBar.className="arch-explanation-head";panelBar.innerHTML='<span>'+icon("book-open")+' TECHNICAL EXPLANATION</span>'+button("restore","panel-bottom","Restore split layout");
 host.before(split);split.append(diagramPane,divider,panel);diagramPane.append(bar,host);panel.append(panelBar,note);
 let ratio=.7,manualRatio=readRatio(),mode="split",pan=true,zoom=1,cx=.5,cy=.5,svg=null,baseBox=null,drag=null,fullOwned=false,layoutFrame=0,modeBeforeFull="split";
 const setRatio=v=>{ratio=clamp(v,.35,.94);split.style.setProperty("--arch-ratio",ratio);divider.setAttribute("aria-valuenow",String(Math.round(ratio*100)))};
 function naturalExplanationHeight(){
   // Measure the actual heading and text at the real panel width, not word count.
   // scrollHeight includes the padding of the note but excludes the separate toolbar.
   return Math.ceil(note.scrollHeight+2);
 }
 function adapt(){
   if(mode!=="split")return;
   const available=split.clientHeight-divider.offsetHeight;
   if(available<=0)return;
   if(manualRatio!==null){setRatio(manualRatio);split.dataset.sizing="manual";return}
   const measured=naturalExplanationHeight();
   // Compact notes use their natural height; long notes remain readable and scrollable.
   const desired=clamp(measured,42,Math.max(42,available*.48));
   setRatio(1-desired/available);
   split.dataset.sizing="auto";
 }
 function scheduleAdapt(){if(layoutFrame)cancelAnimationFrame(layoutFrame);layoutFrame=requestAnimationFrame(()=>{layoutFrame=0;adapt()})}
 function saveRatio(){manualRatio=ratio;split.dataset.sizing="manual"}
 function autoSize(){manualRatio=null;scheduleAdapt()}
 setRatio(ratio);
 divider.setAttribute("aria-valuemax","94");
 function syncButtons(){const buttons=[...bar.querySelectorAll("button"),...panelBar.querySelectorAll("button")];for(const b of buttons){const a=b.dataset.arch;if(["pan","explain","collapse","max","full"].includes(a))b.setAttribute("aria-pressed",String(a==="pan"?pan:a==="explain"?mode==="explanation":a==="collapse"||a==="max"?mode==="architecture":fullOwned));if(a==="auto"){b.setAttribute("aria-pressed",String(manualRatio===null))}if(a==="max"){b.innerHTML=icon(mode==="architecture"?"minimize":"maximize");b.title=mode==="architecture"?"Restore split layout":"Maximize architecture";b.setAttribute("aria-label",b.title)}if(a==="collapse"){b.title=mode==="architecture"?"Show technical explanation":"Hide technical explanation";b.setAttribute("aria-label",b.title)}if(a==="full"){b.innerHTML=icon(fullOwned?"minimize":"expand");b.title=fullOwned?"Exit fullscreen architecture":"Fullscreen architecture";b.setAttribute("aria-label",b.title)}}host.classList.toggle("pan-enabled",pan)}
 function setMode(next){mode=next;split.dataset.mode=mode;panel.tabIndex=mode==="explanation"?0:-1;syncButtons();scheduleAdapt();requestAnimationFrame(()=>apply())}
 // Focus the reading region with Tab to scroll it without advancing the lesson.
 panel.addEventListener("keydown",e=>{if(mode==="explanation"&&e.target===panel&&["ArrowUp","ArrowDown","PageUp","PageDown","Home","End"," "].includes(e.key))e.stopPropagation()});
 function parseBox(el){const b=(el.getAttribute("viewBox")||"0 0 1200 510").trim().split(/[\s,]+/).map(Number);return b.length===4&&b.every(Number.isFinite)&&b[2]>0&&b[3]>0?b:[0,0,1200,510]}
 function apply(){if(!svg||!baseBox)return;const [x,y,w,h]=baseBox;const vw=w/zoom,vh=h/zoom;svg.setAttribute("viewBox",[x+cx*w-vw/2,y+cy*h-vh/2,vw,vh].join(" "));bar.querySelector(".arch-zoom").textContent=Math.round(zoom*100)+"%"}
 function refresh(){const next=host.querySelector("svg.diagram")||host.querySelector("svg");if(next===svg)return;svg=next;if(svg){baseBox=parseBox(svg);svg.setAttribute("preserveAspectRatio","xMidYMid meet");apply()}}
 function reset(){zoom=1;cx=.5;cy=.5;apply()}
 function zoomBy(f){zoom=clamp(zoom*f,.25,8);apply()}
 function fit(){if(!svg||!baseBox){reset();return}const [x,y,w,h]=baseBox;let b;try{b=svg.getBBox()}catch(e){}if(!b||!b.width||!b.height){reset();return}zoom=clamp(Math.min(w/(b.width*1.08),h/(b.height*1.08)),.25,8);cx=(b.x+b.width/2-x)/w;cy=(b.y+b.height/2-y)/h;apply()}
 function toggleFull(){if(document.fullscreenElement===viewport){document.exitFullscreen?.();return}modeBeforeFull=mode;setMode("architecture");if(viewport.requestFullscreen){try{const promise=viewport.requestFullscreen();if(promise?.catch)promise.catch(()=>{})}catch(e){}}}
 document.addEventListener("fullscreenchange",()=>{const was=fullOwned;fullOwned=document.fullscreenElement===viewport;if(was&&!fullOwned)setMode(modeBeforeFull);syncButtons()});
 function action(a){if(a==="in")zoomBy(1.25);if(a==="out")zoomBy(.8);if(a==="reset")reset();if(a==="fit")fit();if(a==="auto"){autoSize();syncButtons()}if(a==="pan"){pan=!pan;syncButtons()}if(a==="explain")setMode(mode==="explanation"?"split":"explanation");if(a==="collapse"||a==="max")setMode(mode==="architecture"?"split":"architecture");if(a==="restore")setMode("split");if(a==="full")toggleFull()}
 stage.addEventListener("click",e=>{const b=e.target.closest("[data-arch]");if(b){e.preventDefault();e.stopPropagation();action(b.dataset.arch)}});
 divider.addEventListener("pointerdown",e=>{e.preventDefault();divider.setPointerCapture?.(e.pointerId);divider.dataset.dragging="1"});
 divider.addEventListener("pointermove",e=>{if(!divider.dataset.dragging)return;const b=split.getBoundingClientRect();if(b.height){setRatio((e.clientY-b.top)/b.height);manualRatio=ratio}});
 function endDivider(){delete divider.dataset.dragging;saveRatio()}
 divider.addEventListener("pointerup",endDivider);divider.addEventListener("pointercancel",endDivider);divider.addEventListener("lostpointercapture",endDivider);
 divider.addEventListener("dblclick",()=>{autoSize();syncButtons()});
 divider.addEventListener("keydown",e=>{if(e.key==="ArrowUp"||e.key==="ArrowDown"){e.preventDefault();e.stopPropagation();setRatio(ratio+(e.key==="ArrowDown"?.03:-.03));saveRatio()}});
 host.addEventListener("pointerdown",e=>{if(!pan||!svg||e.button!==0)return;const box=svg.getBoundingClientRect();const [,,w,h]=baseBox;const units=Math.max(w/zoom/Math.max(1,box.width),h/zoom/Math.max(1,box.height));drag={id:e.pointerId,x:e.clientX,y:e.clientY,cx,cy,units};host.setPointerCapture?.(e.pointerId);host.classList.add("dragging");e.preventDefault()});
 host.addEventListener("pointermove",e=>{if(!drag||drag.id!==e.pointerId)return;cx=drag.cx-(e.clientX-drag.x)*drag.units/baseBox[2];cy=drag.cy-(e.clientY-drag.y)*drag.units/baseBox[3];apply()});
 function endPan(){drag=null;host.classList.remove("dragging")}
 host.addEventListener("pointerup",endPan);host.addEventListener("pointercancel",endPan);host.addEventListener("lostpointercapture",endPan);
 host.addEventListener("wheel",e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();zoomBy(e.deltaY<0?1.12:1/1.12)},{passive:false});
 addEventListener("keydown",e=>{if(e.target?.closest?.("input,select,textarea,[contenteditable]")||e.altKey||e.ctrlKey||e.metaKey)return;const k=e.key.toLowerCase(),keys={"+":"in","=":"in","-":"out","0":"reset","z":"fit","a":"auto","m":"max","e":"explain"};if(keys[k]){e.preventDefault();action(keys[k])}else if(k==="escape"&&mode!=="split"&&!document.fullscreenElement)setMode("split")});
 if(typeof MutationObserver!=="undefined"){new MutationObserver(()=>{refresh();scheduleAdapt()}).observe(host,{childList:true});new MutationObserver(scheduleAdapt).observe(note,{childList:true,subtree:true,characterData:true})}
 if(typeof ResizeObserver!=="undefined")new ResizeObserver(scheduleAdapt).observe(split);
 refresh();setMode("split");scheduleAdapt();if(document.fonts?.ready)document.fonts.ready.then(scheduleAdapt);
 return {setMode,zoomBy,reset,fit,getState:()=>({ratio,mode,zoom,cx,cy,manual:manualRatio!==null})};
}
window.StorageLayout={attach};
})();
