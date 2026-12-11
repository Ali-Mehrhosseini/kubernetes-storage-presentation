
(()=>{"use strict";
const P=window.StorageProfiles,profile=P?.active()||null,requested=new URLSearchParams(location.search).get("profile");
const all=window.StorageChapters.flatMap(c=>c.slides),pages=P?P.selectPages(profile,all):all,frame=document.getElementById("slide-frame");
if(requested&&(!profile||!pages.length)){location.replace("builder.html");return}
let index=Math.max(0,pages.findIndex(p=>p.id===new URLSearchParams(location.search).get("topic")));
function show(){const p=pages[index];frame.title=p.label;history.replaceState(null,"",P?P.presenterURL("",p.id,profile):"?topic="+encodeURIComponent(p.id))}
function load(i){if(i<0||i>=pages.length)return;index=i;frame.src=(pages[index].id==="storage-types"?"slides/storage/types-scroll.html":pages[index].path)+(P?P.params(profile,true,pages[index].id):"?embed=1");show()}
function fullscreen(){if(document.fullscreenElement)document.exitFullscreen?.();else document.documentElement.requestFullscreen?.()?.catch(()=>{})}
function send(type,key){frame.contentWindow?.postMessage({type,key},location.origin)}
addEventListener("message",e=>{
 if(e.origin!==location.origin||e.source!==frame.contentWindow)return;
 const d=e.data;
 if(d?.type==="storage-topic"){const i=pages.findIndex(p=>p.id===d.id);if(i>=0){index=i;show()}}
 if(d?.type==="storage-fullscreen")fullscreen();
 if(d?.type==="storage-topic-nav"&&[1,-1].includes(d.delta))load(index+d.delta);
});
addEventListener("keydown",e=>{
 if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.target?.closest?.("input,select,textarea,[contenteditable]"))return;
 const k=e.key.toLowerCase();
 if(k==="c"||k==="h"){if(!e.repeat){e.preventDefault();send("storage-toggle-controls")}return}
 if(["ArrowUp","ArrowDown"," ","Home"].includes(e.key)||k==="d"){e.preventDefault();send("storage-animation-key",e.key);return}
 if(e.key==="ArrowRight"||e.key==="PageDown"){e.preventDefault();load(index+1)}
 else if(e.key==="ArrowLeft"||e.key==="PageUp"){e.preventDefault();load(index-1)}
 else if(k==="f"){e.preventDefault();fullscreen()}
});
load(index);
})();
