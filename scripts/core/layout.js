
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
function readRatio(key){try{const x=localStorage.getItem(key);return x===null?null:clamp(Number(x)||.7,.25,.93)}catch(e){return null}}
function attach(stage,{frames=()=>[],notes=()=>[],topic="default"}={}){
 if(stage.dataset.archMounted)return;stage.dataset.archMounted="1";
 const host=stage.querySelector(".labdiagram"),note=stage.querySelector(".note"),viewport=stage.closest(".deck-viewport");
 if(!host||!note||!viewport)return;
 const split=document.createElement("div");split.className="arch-split";
 const diagramPane=document.createElement("div");diagramPane.className="arch-pane";
 const bar=document.createElement("div");bar.className="arch-tools";bar.setAttribute("role","toolbar");bar.setAttribute("aria-label","Architecture view controls");
 bar.innerHTML='<span class="arch-kicker">'+icon("network")+' ARCHITECTURE</span><span class="arch-tool-spacer"></span>'+button("out","zoom-out","Zoom out (−)")+'<output class="arch-zoom" aria-live="polite">100%</output>'+button("in","zoom-in","Zoom in (+)")+button("reset","rotate-ccw","Reset zoom (0)")+button("fit","scan","Fit diagram to view")+button("auto","panel-bottom","Automatic layout (A)")+button("pan","hand","Toggle drag to pan")+'<i class="arch-separator"></i>'+button("explain","book-open","Explanation only")+button("collapse","panel-bottom","Toggle explanation panel")+button("max","maximize","Maximize architecture")+button("full","expand","Fullscreen architecture");
 const divider=document.createElement("div");divider.className="arch-divider";divider.tabIndex=0;divider.setAttribute("role","separator");divider.setAttribute("aria-orientation","horizontal");divider.setAttribute("aria-label","Resize architecture and explanation panels");divider.setAttribute("aria-valuemin","25");divider.setAttribute("aria-valuemax","93");divider.innerHTML='<span></span>';
 const panel=document.createElement("div");panel.className="arch-explanation";panel.setAttribute("aria-label","Technical explanation");
 const panelBar=document.createElement("div");panelBar.className="arch-explanation-head";panelBar.innerHTML='<span class="sr-only">Technical explanation</span>'+button("restore","panel-bottom","Restore split layout");
 host.before(split);split.append(diagramPane,divider,panel);diagramPane.append(bar,host);panel.append(panelBar,note);
 
 const ratioKey="storage-layout-v11:"+topic;
 let manual=readRatio(ratioKey),ratio=manual??.82,mode="split",pan=true,zoom=1,cx=.5,cy=.5,svg=null,baseBox=null,originalBox=null,stableBox=null,drag=null,fullOwned=false,priorMode="split",orientation="stack",pending=false,lastMetrics="";
 const setRatio=v=>{ratio=clamp(v,.25,.93);split.style.setProperty("--arch-ratio",ratio);divider.setAttribute("aria-valuenow",String(Math.round(ratio*100)))};
 setRatio(ratio);
 function saveRatio(){try{if(manual===null)localStorage.removeItem(ratioKey);else localStorage.setItem(ratioKey,String(manual))}catch(e){}}
 function validBox(b){return b&&[b.x,b.y,b.width,b.height].every(Number.isFinite)&&b.width>1&&b.height>1}
 function bounds(el){try{const b=el.getBBox({fill:true,stroke:true,markers:true});if(validBox(b))return [b.x,b.y,b.width,b.height]}catch(e){}try{const b=el.getBBox();if(validBox(b))return [b.x,b.y,b.width,b.height]}catch(e){}return null}
 function union(a,b){if(!a)return b;if(!b)return a;const x=Math.min(a[0],b[0]),y=Math.min(a[1],b[1]);return [x,y,Math.max(a[0]+a[2],b[0]+b[2])-x,Math.max(a[1]+a[3],b[1]+b[3])-y]}
 function measureFrames(){
  if(!svg||!originalBox)return;
  const sandbox=document.createElement("div");sandbox.className="arch-measure-svg";stage.append(sandbox);
  let u=null;
  try{const source=frames();for(const html of source){sandbox.innerHTML=html;const el=sandbox.querySelector("svg");if(el)u=union(u,bounds(el))}}catch(e){}
  finally{sandbox.remove()}
  u=union(u,bounds(svg));if(!u)return;
  const margin=Math.max(15,Math.min(28,Math.max(u[2],u[3])*.02));
  stableBox=[u[0]-margin,u[1]-margin,u[2]+2*margin,u[3]+2*margin];
  baseBox=stableBox;apply();queueAdaptive();
 }
 function measureNote(width){
  const measure=document.createElement("div");measure.className="arch-measure-note";measure.style.width=Math.max(180,width)+"px";
  const n=note.cloneNode(true);n.removeAttribute("aria-live");measure.append(n);stage.append(measure);let h=0;
  try{const all=notes();if(all.length){for(const html of all){n.innerHTML=html;h=Math.max(h,n.offsetHeight)}}else h=n.offsetHeight}
  finally{measure.remove()}return Math.ceil(h)+4;
 }
 function adaptive(){
  pending=false;if(mode!=="split")return;
  const w=split.clientWidth,h=split.clientHeight;if(!w||!h)return;
  const b=stableBox||originalBox||[0,0,1200,510],aspect=b[2]/b[3];
  const intrinsic=measureNote(w-8);
  const next=aspect<1.38&&w/h>1.3&&intrinsic>=94?"side":"stack";
  const extent=next==="side"?w:h,dividerSize=12;
  let auto;if(next==="side"){const textWidth=Math.min(w*.46,Math.max(260,w*.34));auto=1-textWidth/(extent-dividerSize)}
  else auto=1-Math.min((h-dividerSize)*.46,Math.max(intrinsic,42))/(extent-dividerSize);
  orientation=next;split.dataset.orientation=next;divider.setAttribute("aria-orientation",next==="side"?"vertical":"horizontal");
  setRatio(manual??clamp(auto,.54,.93));const sig=[w,h,orientation,ratio].join(":");if(sig!==lastMetrics){lastMetrics=sig;apply()}
 }
 function queueAdaptive(){if(pending)return;pending=true;requestAnimationFrame(adaptive)}

 function syncButtons(){const buttons=[...bar.querySelectorAll("button"),...panelBar.querySelectorAll("button")];for(const b of buttons){const a=b.dataset.arch;if(["pan","explain","collapse","max","full"].includes(a))b.setAttribute("aria-pressed",String(a==="pan"?pan:a==="explain"?mode==="explanation":a==="collapse"||a==="max"?mode==="architecture":fullOwned));if(a==="max"){b.innerHTML=icon(mode==="architecture"?"minimize":"maximize");b.title=mode==="architecture"?"Restore split layout":"Maximize architecture";b.setAttribute("aria-label",b.title)}if(a==="collapse"){b.title=mode==="architecture"?"Show technical explanation":"Hide technical explanation";b.setAttribute("aria-label",b.title)}if(a==="full"){b.innerHTML=icon(fullOwned?"minimize":"expand");b.title=fullOwned?"Exit fullscreen architecture":"Fullscreen architecture";b.setAttribute("aria-label",b.title)}}host.classList.toggle("pan-enabled",pan)}
 function setMode(next){mode=next;split.dataset.mode=mode;syncButtons();requestAnimationFrame(()=>{apply();queueAdaptive()})}
 function parseBox(el){const b=(el.getAttribute("viewBox")||"0 0 1200 510").trim().split(/[\s,]+/).map(Number);return b.length===4&&b.every(Number.isFinite)&&b[2]>0&&b[3]>0?b:[0,0,1200,510]}
 function apply(){if(!svg||!baseBox)return;const [x,y,w,h]=baseBox;const vw=w/zoom,vh=h/zoom;svg.setAttribute("viewBox",[x+cx*w-vw/2,y+cy*h-vh/2,vw,vh].join(" "));bar.querySelector(".arch-zoom").textContent=Math.round(zoom*100)+"%"}
 function refresh(){const next=host.querySelector("svg.diagram")||host.querySelector("svg");if(next===svg)return;svg=next;if(svg){originalBox=parseBox(svg);baseBox=stableBox||originalBox;svg.setAttribute("preserveAspectRatio","xMidYMid meet");apply();queueAdaptive()}}
 function reset(){zoom=1;cx=.5;cy=.5;apply()}
 function zoomBy(f){zoom=clamp(zoom*f,.25,8);apply()}
 function fit(){if(!stableBox)measureFrames();reset()}
 function toggleFull(){if(document.fullscreenElement===viewport){document.exitFullscreen?.();return}priorMode=mode;setMode("architecture");if(viewport.requestFullscreen){try{const promise=viewport.requestFullscreen();if(promise?.catch)promise.catch(()=>{})}catch(e){}}}
 document.addEventListener("fullscreenchange",()=>{const was=fullOwned;fullOwned=document.fullscreenElement===viewport;if(was&&!fullOwned)setMode(priorMode);syncButtons()});
 function action(a){if(a==="in")zoomBy(1.25);if(a==="out")zoomBy(.8);if(a==="reset")reset();if(a==="fit")fit();if(a==="auto"){manual=null;saveRatio();queueAdaptive()}if(a==="pan"){pan=!pan;syncButtons()}if(a==="explain")setMode(mode==="explanation"?"split":"explanation");if(a==="collapse"||a==="max")setMode(mode==="architecture"?"split":"architecture");if(a==="restore")setMode("split");if(a==="full")toggleFull()}
 split.addEventListener("click",e=>{const b=e.target.closest("[data-arch]");if(b){e.preventDefault();e.stopPropagation();action(b.dataset.arch)}});
 divider.addEventListener("pointerdown",e=>{e.preventDefault();divider.setPointerCapture?.(e.pointerId);divider.dataset.dragging="1"});
 divider.addEventListener("pointermove",e=>{if(!divider.dataset.dragging)return;const b=split.getBoundingClientRect();const size=orientation==="side"?b.width:b.height;if(size){manual=clamp((orientation==="side"?e.clientX-b.left:e.clientY-b.top)/size,.25,.93);setRatio(manual)}});
 function endDivider(){delete divider.dataset.dragging;saveRatio()}
 divider.addEventListener("pointerup",endDivider);divider.addEventListener("pointercancel",endDivider);divider.addEventListener("lostpointercapture",endDivider);
 divider.addEventListener("keydown",e=>{if((orientation==="stack"&&["ArrowUp","ArrowDown"].includes(e.key))||(orientation==="side"&&["ArrowLeft","ArrowRight"].includes(e.key))){e.preventDefault();e.stopPropagation();manual=clamp(ratio+(["ArrowDown","ArrowRight"].includes(e.key)?.03:-.03),.25,.93);setRatio(manual);saveRatio()}});
 host.addEventListener("pointerdown",e=>{if(!pan||!svg||e.button!==0)return;const box=svg.getBoundingClientRect();const [,,w,h]=baseBox;const units=Math.max(w/zoom/Math.max(1,box.width),h/zoom/Math.max(1,box.height));drag={id:e.pointerId,x:e.clientX,y:e.clientY,cx,cy,units};host.setPointerCapture?.(e.pointerId);host.classList.add("dragging");e.preventDefault()});
 host.addEventListener("pointermove",e=>{if(!drag||drag.id!==e.pointerId)return;cx=drag.cx-(e.clientX-drag.x)*drag.units/baseBox[2];cy=drag.cy-(e.clientY-drag.y)*drag.units/baseBox[3];apply()});
 function endPan(){drag=null;host.classList.remove("dragging")}
 host.addEventListener("pointerup",endPan);host.addEventListener("pointercancel",endPan);host.addEventListener("lostpointercapture",endPan);
 host.addEventListener("wheel",e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();zoomBy(e.deltaY<0?1.12:1/1.12)},{passive:false});
 
 const shortcuts={"+":"in","=":"in","-":"out","0":"reset","m":"max","t":"collapse","a":"auto","e":"explain"};
 document.addEventListener("keydown",e=>{if(e.defaultPrevented||e.target.closest?.("input,select,textarea,[contenteditable]")||e.ctrlKey||e.metaKey||e.altKey)return;const a=shortcuts[e.key.toLowerCase()];if(a){e.preventDefault();e.stopPropagation();action(a)}else if(e.key==="Escape"&&mode!=="split"&&!fullOwned){setMode("split")}},true);
 if(typeof MutationObserver!=="undefined"){new MutationObserver(refresh).observe(host,{childList:true});new MutationObserver(queueAdaptive).observe(note,{childList:true,subtree:true,characterData:true})}
 if(typeof ResizeObserver!=="undefined")new ResizeObserver(queueAdaptive).observe(split);
 const footer=stage.querySelector(".presentation-footer"),chrome=window.StorageChrome?.attach(stage,{regions:[bar,panelBar,footer].filter(Boolean),onReveal:()=>{if(document.body.classList.contains("present-embed")&&window.parent!==window&&typeof window.parent.postMessage==="function")window.parent.postMessage({type:"storage-chrome-reveal"},location.origin)}});
 document.addEventListener("keydown",e=>{if(e.key.toLowerCase()==="h"&&!e.target.closest?.("input,select,textarea,[contenteditable]")&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();chrome?.toggle();if(document.body.classList.contains("present-embed")&&window.parent!==window)window.parent.postMessage({type:"storage-chrome-toggle"},location.origin)}});
 window.addEventListener("message",e=>{if(e.source!==window.parent||e.origin!==location.origin)return;if(e.data?.type==="storage-chrome-show")chrome?.show(false);if(e.data?.type==="storage-chrome-toggle")chrome?.toggle();if(e.data?.type==="storage-layout-restore")setMode("split")});
 refresh();setMode("split");const initial=()=>{measureFrames();queueAdaptive()};if(document.fonts?.ready)document.fonts.ready.then(initial);else requestAnimationFrame(initial);
 return {setMode,zoomBy,reset,fit,getState:()=>({ratio,mode,zoom,cx,cy,orientation,manual,stableBox})};

}
window.StorageLayout={attach};
})();
