
(()=>{"use strict";const pages=window.StorageChapters.flatMap(c=>c.slides),icon=window.StorageIcons,frame=document.getElementById("slide-frame"),get=id=>document.getElementById(id);let index=Math.max(0,pages.findIndex(p=>p.id===new URLSearchParams(location.search).get("topic")));
const key="longhorn-presentation-theme";let theme;function updateTheme(){try{theme=localStorage.getItem(key)}catch(e){}theme=theme||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");document.documentElement.dataset.theme=theme;get("theme").innerHTML=icon(theme==="dark"?"sun":"moon")}updateTheme();
function show(){const p=pages[index];get("title").textContent=p.label;get("position").textContent=(index+1)+" / "+pages.length;get("exit").href=p.path;get("prev").disabled=index===0;get("next").disabled=index===pages.length-1;history.replaceState(null,"","?topic="+encodeURIComponent(p.id))}
function load(i){if(i<0||i>=pages.length)return;index=i;frame.src=pages[index].path+"?embed=1";show()}
get("prev").innerHTML=icon("chevron-left");get("next").innerHTML=icon("chevron-right");get("prev").onclick=()=>load(index-1);get("next").onclick=()=>load(index+1);
get("theme").onclick=()=>{theme=theme==="dark"?"light":"dark";try{localStorage.setItem(key,theme)}catch(e){}updateTheme()};addEventListener("storage",e=>{if(e.key===key)updateTheme()});
function fullscreen(){if(document.fullscreenElement)document.exitFullscreen?.();else document.documentElement.requestFullscreen?.()?.catch(()=>{})}
function updateFull(){get("fullscreen").innerHTML=icon(document.fullscreenElement?"minimize":"maximize");get("fullscreen").title=document.fullscreenElement?"Exit fullscreen":"Enter fullscreen"}get("fullscreen").onclick=fullscreen;document.addEventListener("fullscreenchange",updateFull);updateFull();
addEventListener("message",e=>{if(e.origin!==location.origin||e.source!==frame.contentWindow)return;const d=e.data;if(d?.type==="storage-topic"){const i=pages.findIndex(p=>p.id===d.id);if(i>=0){index=i;show()}}if(d?.type==="storage-fullscreen")fullscreen()});
addEventListener("keydown",e=>{if(e.key==="ArrowRight"||e.key==="PageDown"){e.preventDefault();load(index+1)}else if(e.key==="ArrowLeft"||e.key==="PageUp"){e.preventDefault();load(index-1)}else if(e.key.toLowerCase()==="f")fullscreen()});load(index);
})();
