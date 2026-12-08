
(()=>{"use strict";
function attach(stage){
 if(stage.dataset.chromeMounted)return;stage.dataset.chromeMounted="1";
 const top=stage.querySelector(".top");
 const toggle=document.createElement("button");toggle.type="button";toggle.className="control-edge";toggle.innerHTML='<svg class="lucide-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/><circle cx="9" cy="6" r="2" fill="var(--surface)"/><circle cx="15" cy="12" r="2" fill="var(--surface)"/><circle cx="9" cy="18" r="2" fill="var(--surface)"/></svg><span>Controls</span>';
 top.append(toggle);
 const settings=stage.querySelector(".presentation-settings");
 if(settings){settings.id="presentation-settings";toggle.setAttribute("aria-controls",settings.id)}
 function set(show){
  if(!show&&settings?.contains(document.activeElement))toggle.focus({preventScroll:true});
  if(settings)settings.hidden=!show;
  stage.dataset.controls=show?"shown":"hidden";document.body.dataset.controls=stage.dataset.controls;
  toggle.setAttribute("aria-expanded",String(show));toggle.title=show?"Hide settings (C)":"Show settings (C)";
  toggle.setAttribute("aria-label",toggle.title);
 }
 const flip=()=>set(stage.dataset.controls!=="shown");
 toggle.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();flip()});
 addEventListener("keydown",e=>{
  if(e.defaultPrevented||e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.target?.closest?.("input,select,textarea,[contenteditable]"))return;
  if(e.key.toLowerCase()==="c"||e.key.toLowerCase()==="h"){e.preventDefault();flip()}
 });
 addEventListener("message",e=>{
  if(window.parent===window||e.source!==window.parent||e.origin!==location.origin||e.data?.type!=="storage-toggle-controls")return;
  flip();
 });
 // Explicit toggle only: hover, focus, touch on the diagram, and step navigation
 // never reveal the controls or steal space from the presentation.
 set(false);
 return {set,flip};
}
window.StorageChrome={attach};
})();
