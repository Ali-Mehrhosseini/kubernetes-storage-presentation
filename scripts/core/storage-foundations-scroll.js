(function(){"use strict";
const lesson=StorageLessons["storage-types"],A=StorageArchitecture,P=StorageProfiles,root=document.querySelector(".reveal"),slides=root.querySelector(".slides"),params=new URLSearchParams(location.search),profile=P.active(),selected=selectStages(profile),records=[];
function selectStages(p){if(!p)return lesson.steps.map((_,i)=>i);const t=p.topics.find(t=>t.id==="storage-types"&&t.enabled);if(!t)return [];return [...new Set(t.steps.filter(s=>s.enabled).map(s=>lesson.steps.indexOf(s.title==="Move filesystem management to the storage server"?"File storage: how it works":s.title)).filter(i=>i>=0))]}
if(params.has("profile")&&!profile||!selected.length){location.replace("../../builder.html");return}
document.documentElement.dataset.theme=StorageTheme.read();
const el=(tag,cls="",value="")=>{const e=document.createElement(tag);e.className=cls;if(value)e.textContent=value;return e};
const beats={
 shared:[{title:"Both clients access the same file",actions:[]},{title:"Computer 1 writes Paid to the shared file",actions:[["access","write0"]]},{title:"Computer 2 reads the updated file",actions:[["access","write0"],["access","read1"]]}],
 api:[{title:"GET watch.jpg: the object does not exist",actions:[["objOp","get"]]},{title:"PUT watch.jpg stores the object",actions:[["objOp","put"]]},{title:"GET watch.jpg retrieves the stored image",actions:[["objOp","put"],["objOp","get"]]},{title:"DELETE watch.jpg removes it from the bucket",actions:[["objOp","put"],["objOp","delete"]]}],
 update:[{title:"Block: update one addressed logical block",actions:[["mode","block"],["update","change"]]},{title:"File: update the selected file range",actions:[["mode","file"],["update","change"]]},{title:"Conventional S3 PUT replaces the complete object",actions:[["mode","object"],["update","change"]]}]
};
const chapter=i=>{const id=lesson.sceneIds[i];if(["block-intro","ssd","rw","files","allocation","stack","remote","block-apps"].includes(id))return ["block","01 / Block foundations"];if(["file-intro","local","conflict","server","nfs","shared","ownership","k8s","file-apps"].includes(id))return ["file","02 / File storage"];if(["object-intro","shop-start","growth","interface","object","bucket","api","distributed","object-apps"].includes(id))return ["object","03 / Object storage"];return ["compare","04 / Putting it together"]};
const motion=()=>!matchMedia("(prefers-reduced-motion: reduce)").matches;
const output=document.querySelector("output"),prev=document.querySelector("[data-prev]"),next=document.querySelector("[data-next]"),mode=document.querySelector("[data-mode]"),jump=document.querySelector("[data-jump]"),settings=document.querySelector(".fs-settings"),settingsButton=document.querySelector("[data-settings]");
let deck,active=null,frame=0,ready=false;
function fresh(i,beat){const a=lesson.initial();a.step=i;for(const [k,v] of beat.actions||[])lesson.onAction(a,k,v);return a}
function uniqueSvg(markup,prefix){return markup.replace(/\sid="([^"]+)"/g,(_,id)=>' id="'+prefix+id+'"').replace(/url\(#([^)]*)\)/g,(_,id)=>'url(#'+prefix+id+')').replace(/\b(href|xlink:href)="#([^"]+)"/g,(_,k,id)=>k+'="#'+prefix+id+'"')}
function drawCues(rec,reveal=false){
 const values=lesson.speakingCues(rec.state),key=JSON.stringify(values);if(rec.cueKey===key&&!reveal)return;rec.cueKey=key;rec.cues.replaceChildren(...values.map((term,i)=>{const item=el("div","fs-cue");item.dataset.cue=String(i);item.append(el("strong","",term));return item}));if(reveal&&motion()&&active===rec)rec.cues.querySelectorAll(".fs-cue").forEach((item,i)=>{const a=item.animate([{opacity:0,transform:"translateY(9px)"},{opacity:1,transform:"translateY(0)"}],{duration:380,delay:150+i*220,easing:"cubic-bezier(.2,.8,.2,1)",fill:"both"});a.onfinish=()=>a.cancel()});
}
function draw(rec,animate=false){drawCues(rec,false);rec.diagram.innerHTML=uniqueSvg(lesson.render(rec.state),"fs"+rec.index+"-");rec.actions.innerHTML=lesson.controls(rec.state);const svg=rec.diagram.querySelector("svg.diagram");if(svg){svg.pauseAnimations?.();A.layoutLabels(svg);if(active===rec&&motion()){svg.setCurrentTime?.(0);svg.unpauseAnimations?.()}if(animate&&motion()){const groups=[...svg.querySelectorAll("[data-updated=true],[data-present=true]")];groups.forEach((g,i)=>g.animate([{opacity:.32},{opacity:1}],{duration:420,delay:Math.min(i*45,260),easing:"ease-out"}))}}}
function stopBlock(rec,finish=false){clearTimeout(rec.blockTimer);rec.blockTimer=null;rec.blockToken=(rec.blockToken||0)+1;if(finish&&rec.state.blockPhase!=="done"){if(rec.state.blockOp==="write")rec.state.blockValue=78;rec.state.blockPhase="done";draw(rec,false)}}
function blockOperation(rec,op){
 stopBlock(rec);if(op==="reset"||op==="stop"){lesson.onAction(rec.state,"block",op);draw(rec,true);return}
 const a=rec.state;if(!motion()){lesson.onAction(a,"block",op);draw(rec,true);return}
 const token=rec.blockToken;a.blockOp=op;a.blockPhase="request";draw(rec,false);
 const advance=()=>{if(rec.blockToken!==token)return;if(a.blockPhase==="request"){if(op==="write")a.blockValue=78;a.blockPhase="response";draw(rec,false);rec.blockTimer=setTimeout(advance,930)}else{a.blockPhase="done";rec.blockTimer=null;draw(rec,true)}};
 rec.blockTimer=setTimeout(advance,930);
}
function stopServer(rec){clearTimeout(rec.serverTimer);rec.serverTimer=null;rec.serverToken=(rec.serverToken||0)+1}
function serverOperation(rec,op){
 stopServer(rec);
 if(op==="reset"||!motion()){lesson.onAction(rec.state,"serverFlow",op);draw(rec,true);return}
 const token=rec.serverToken,phases=[["request",1320],["allocate",670],["write",920],["stored",0]];
 function run(i){if(rec.serverToken!==token)return;rec.state.serverPhase=phases[i][0];draw(rec,i===3);if(i<3)rec.serverTimer=setTimeout(()=>run(i+1),phases[i][1]);else rec.serverTimer=null}
 run(0);
}
function stopConflict(rec){clearTimeout(rec.conflictTimer);rec.conflictTimer=null;rec.conflictToken=(rec.conflictToken||0)+1;rec.state.conflictPending=0}
function conflictOperation(rec,op){
 stopConflict(rec);
 if(op==="reset"||!motion()){lesson.onAction(rec.state,"conflict",op);draw(rec,true);return}
 if(rec.state.conflict===2)return;
 const token=rec.conflictToken;rec.state.conflictPending=rec.state.conflict+1;draw(rec,false);
 rec.conflictTimer=setTimeout(()=>{if(rec.conflictToken!==token)return;lesson.onAction(rec.state,"conflict","advance");rec.conflictTimer=null;draw(rec,true)},1280);
}
for(const i of selected){const id=lesson.sceneIds[i],list=beats[id]||[{title:lesson.steps[i],actions:[]}];for(const [bi,beat] of list.entries()){
 const s=el("section","fs-scene");s.dataset.stage=id;s.dataset.beat=String(bi);const [key,label]=chapter(i);s.dataset.chapter=key;const inner=el("div","fs-scene-inner"),k=el("div","fs-kicker",label);k.append(el("span","",list.length>1?"Demonstration "+(bi+1)+" / "+list.length:""));const title=el("h2","fs-title",beat.title),diagram=el("div","fs-diagram"),actions=el("div","fs-actions"),cues=el("div","fs-cues");cues.setAttribute("aria-label","Key teaching points");inner.append(k,title,diagram,cues,actions);s.append(inner);slides.append(s);const rec={index:records.length,i,beat,s,diagram,actions,cues,state:fresh(i,beat)};records.push(rec);draw(rec);
 actions.addEventListener("click",e=>{const b=e.target.closest("[data-lesson-action]");if(!b)return;e.stopPropagation();if(rec.s.dataset.stage==="conflict"&&b.dataset.lessonAction==="conflict"){conflictOperation(rec,b.dataset.value);return}if(rec.s.dataset.stage==="server"&&b.dataset.lessonAction==="serverFlow"){serverOperation(rec,b.dataset.value);return}if(rec.s.dataset.stage==="rw"&&b.dataset.lessonAction==="block"){blockOperation(rec,b.dataset.value);return}lesson.onAction(rec.state,b.dataset.lessonAction,b.dataset.value);draw(rec,true);requestAnimationFrame(()=>A.layoutLabels(rec.diagram.querySelector("svg")))});
 const op=el("option","",String(rec.index+1).padStart(2,"0")+" · "+beat.title);op.value=rec.index;jump.append(op);
}}
function sync(){frame=0;const rec=records.find(r=>r.s===deck.getCurrentSlide());if(!rec)return;const changed=active!==rec;if(changed){if(active){active.s.dataset.active="false";if(active.s.dataset.stage==="rw")stopBlock(active,true);if(active.s.dataset.stage==="conflict"&&active.state.conflictPending){stopConflict(active);draw(active,false)}if(active.s.dataset.stage==="server"){stopServer(active);if(active.state.serverPhase!=="stored"){active.state.serverPhase="idle";draw(active,false)}}active.diagram.querySelector("svg")?.pauseAnimations?.()}active=rec;rec.s.dataset.active="true";drawCues(rec,true);if(rec.s.dataset.stage==="server"&&rec.state.serverPhase==="idle")serverOperation(rec,"replay");const svg=rec.diagram.querySelector("svg");A.layoutLabels(svg);if(motion()){svg?.setCurrentTime?.(0);svg?.unpauseAnimations?.();if(rec.s.dataset.stage==="ssd") [...svg.querySelectorAll("[data-block]")].forEach((g,i)=>g.animate([{opacity:0,translate:"0 7px"},{opacity:1,translate:"0 0"}],{duration:380,delay:i*34,fill:"both",easing:"ease-out"}));else if(rec.s.dataset.stage==="growth") rec.diagram.animate([{opacity:.45},{opacity:1}],{duration:450});else if(rec.s.dataset.stage==="conflict"&&rec.state.conflict===2)svg.querySelector('[data-block="3"]')?.animate([{opacity:1},{opacity:.4},{opacity:1}],{duration:800,iterations:2})}}else A.layoutLabels(rec.diagram.querySelector("svg"));if(!motion())rec.diagram.querySelector("svg")?.pauseAnimations?.();output.textContent=(rec.index+1)+" / "+records.length;prev.disabled=rec.index===0;next.disabled=rec.index===records.length-1;jump.value=rec.index;mode.textContent=deck.isScrollView()?"Slide view":"Scroll view";document.body.dataset.view=deck.isScrollView()?"scroll":"slide";document.body.dataset.current=rec.index;}
function queue(){if(!frame)frame=requestAnimationFrame(sync)}
function go(n){if(!ready)return;n=Math.max(0,Math.min(records.length-1,Number(n)));if(deck.isScrollView()){const v=deck.getViewportElement();v.scrollTop=(n+.5)/records.length*(v.scrollHeight-v.offsetHeight)}else deck.slide(n,0);queue()}
function toggleSettings(){settings.hidden=!settings.hidden;settingsButton.setAttribute("aria-expanded",String(!settings.hidden))}
prev.onclick=()=>go((active?.index||0)-1);next.onclick=()=>go((active?.index||0)+1);jump.onchange=()=>go(jump.value);settingsButton.onclick=toggleSettings;mode.onclick=()=>{const n=active?.index||0;deck.toggleScrollView();requestAnimationFrame(()=>{deck.layout();go(n);requestAnimationFrame(()=>go(n))})};
document.querySelector("[data-reset]").onclick=()=>{if(active){stopBlock(active);stopServer(active);stopConflict(active);active.state=fresh(active.i,active.beat);draw(active,true)}};
function theme(){StorageTheme.set(StorageTheme.read()==="dark"?"light":"dark");document.querySelector("[data-theme-toggle]").textContent=StorageTheme.read()==="dark"?"Light mode":"Dark mode";queue()}
document.querySelector("[data-theme-toggle]").onclick=theme;
document.querySelector("[data-full]").onclick=()=>{if(parent!==window)parent.postMessage({type:"storage-fullscreen"},location.origin);else if(document.fullscreenElement)document.exitFullscreen?.();else document.documentElement.requestFullscreen?.()?.catch(()=>{})};
document.querySelector("[data-workspace]").href="types.html"+P.params(profile,false);
function key(k){if(k==="ArrowDown"||k===" "||k==="PageDown")go((active?.index||0)+1);else if(k==="ArrowUp"||k==="PageUp")go((active?.index||0)-1);else if(k==="Home")go(0);else if(k.toLowerCase()==="d")theme();else return false;return true}
addEventListener("keydown",e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.target.closest?.("input,select,textarea,button"))return;if(key(e.key))e.preventDefault();else if(["c","h"].includes(e.key.toLowerCase())){e.preventDefault();toggleSettings()}else if(parent!==window&&["ArrowRight","ArrowLeft"].includes(e.key)){e.preventDefault();parent.postMessage({type:"storage-topic-nav",delta:e.key==="ArrowRight"?1:-1},location.origin)}});
addEventListener("message",e=>{if(e.origin!==location.origin||e.source!==parent)return;if(e.data?.type==="storage-animation-key")key(e.data.key);if(e.data?.type==="storage-toggle-controls")toggleSettings()});
deck=new Reveal(root,{embedded:true,view:params.get("view")==="slide"?"slide":"scroll",scrollProgress:true,scrollLayout:"full",scrollSnap:false,scrollActivationWidth:0,width:1280,height:720,margin:.025,center:false,controls:false,progress:false,slideNumber:false,hash:false,transition:"fade",keyboard:false,touch:true});
deck.on("slidechanged",queue);deck.on("resize",queue);
deck.initialize().then(()=>{ready=true;deck.getViewportElement().addEventListener("scroll",queue,{passive:true});new ResizeObserver(queue).observe(root);document.fonts.ready.then(queue);document.body.dataset.ready="true";window.StorageFoundationsDeck=deck;queue()}).catch(e=>{document.body.dataset.ready="error";const p=document.querySelector("[data-error]");p.hidden=false;p.textContent=e.message;console.error(e)});
})();