(function runtime(window){"use strict";
const root=document.querySelector(".reveal"),slides=root.querySelector(".slides"),header=document.querySelector(".scroll-toolbar"),counter=header.querySelector("output"),toggle=header.querySelector("[data-mode]"),A=window.StorageArchitecture,story=window.PVScrollStory,lesson=window.StorageLessons[story.lesson],stages=new Map(story.sequence.filter(x=>typeof x==="object").map(x=>[x.id,x]));
const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e};
const records=[];let deck=null,frame=0,current=0,ready=false;
const reduce=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
const button=(txt,fn)=>{const b=el("button","",txt);b.type="button";b.addEventListener("click",e=>{e.stopPropagation();fn()});return b};
const phaseCount=p=>p.id==="why"?window.ClusterOpeningStory.phases.length:p.kind==="code"?p.stages.length:p.kind==="table"?2:p.indices.length>1?p.indices.length:({0:2,1:3,10:3,11:2,12:2}[p.indices[0]]||1);
function section(p,topic,title,body,count,apply){
 const s=el("section","lesson-scroll-section");s.dataset.stage=p.id;s.dataset.phase="0";s.dataset.phases=String(count);s.append(el("div","story-kicker",topic));if(title)s.append(el("h2","story-title",title));else s.classList.add("diagram-section");s.append(body);
 // Native Reveal scroll fragments create sticky scroll intervals; they are semantic
 // phase markers, not duplicate visual content or invisible scroll interception.
 for(let i=1;i<count;i++){const f=el("span","fragment phase-marker");f.dataset.fragmentIndex=String(i-1);f.setAttribute("aria-hidden","true");s.append(f)}
 slides.append(s);const rec={s,count,phase:-1,apply};records.push(rec);return rec;
}
function setPhase(rec,n){n=Math.max(0,Math.min(rec.count-1,n));if(rec.phase===n)return;rec.phase=n;rec.s.dataset.phase=String(n);rec.apply(n)}
function getPhase(s){const f=Number(s.getAttribute("data-fragment")??"-1");return Number.isFinite(f)?f+1:0}
function moveTo(rec,n){if(!ready||!rec)return;const i=records.indexOf(rec);n=Math.max(0,Math.min(rec.count-1,n));
 if(deck.isScrollView()){
  // Reveal 5.1 divides native scroll range by the count of fragment triggers.
  // Full layout makes each trigger a viewport-sized sticky interval.
  const v=deck.getViewportElement(),total=records.reduce((a,r)=>a+r.count,0),offset=records.slice(0,i).reduce((a,r)=>a+r.count,0);
  const mid=(offset+n+.5)/total;
  v.scrollTop=Math.max(0,Math.min(v.scrollHeight-v.clientHeight,mid*v.scrollHeight-v.clientHeight/2));
 }else{deck.slide(i,0,n-1)}
 queueSync();
}
function moveGlobal(delta){const rec=records[current],n=rec.phase+delta;if(n>=0&&n<rec.count)moveTo(rec,n);else{const next=records[current+delta];if(next)moveTo(next,delta>0?0:next.count-1)}}
function phasebar(labels,choose){const bar=el("div","phase-controls");bar.setAttribute("role","group");bar.setAttribute("aria-label","Scroll stages or choose directly");const buttons=labels.map((t,i)=>button(t,()=>choose(i)));bar.append(...buttons);return {bar,update:i=>buttons.forEach((b,j)=>b.setAttribute("aria-pressed",String(j===i)))}}
function animateChanges(diagram,previous){if(reduce())return;for(const g of diagram.querySelectorAll("[data-source-node],[data-flow-id],[data-reveal-part]")){const key=g.dataset.sourceNode||g.dataset.flowId||g.dataset.revealPart;const opacity=g.getAttribute("opacity")||"1";if(opacity==="1"&&previous.get(key)!=="1")g.animate([{opacity:0},{opacity:1}],{duration:280,easing:"ease-out"})}}
function opening(p){
 const body=el("div","story-body cluster-body"),scene=window.ClusterOpeningStory.create();
 body.append(scene);const rec=section(p,"Persistent storage · Kubernetes cluster",null,body,window.ClusterOpeningStory.phases.length,n=>scene.setPhase(n,{motion:!reduce()}));
 rec.s.classList.add("cluster-opening");setPhase(rec,0);
}
function original(p){const body=el("div","story-body"),diagram=el("div","story-diagram"),actions=el("div","story-actions"),state={...lesson.initial(),step:p.indices[0]},count=phaseCount(p),idx=p.indices[0];let rec;
 const labels=p.indices.length>1?["Request","Class","Volume","Bind PV","Mount"]:({0:["Original Pod","Replace Pod"],1:["PVC","StorageClass","PV"],10:["Saved order","Delete Pod","Replacement Pod"],11:["Storage resources","Nodes & scope"],12:["Question","Choose answer"]}[idx]||["Overview"]);
 const controls=phasebar(labels,i=>moveTo(rec,i));body.append(controls.bar,diagram,actions);
 function render(){const old=new Map([...diagram.querySelectorAll("[data-source-node],[data-flow-id],[data-reveal-part]")].map(g=>[g.dataset.sourceNode||g.dataset.flowId||g.dataset.revealPart,g.getAttribute("opacity")||"1"]));A.mountScene(diagram,lesson.render(state));animateChanges(diagram,old);actions.innerHTML=idx===12&&rec.phase===0?"":lesson.controls?.(state)||"";if(diagram.closest("section")!==deck?.getCurrentSlide())diagram.querySelector("svg")?.pauseAnimations?.()}
 rec=section(p,p.indices.length>1?"Dynamic provisioning · mechanism":"PV · PVC · StorageClass",null,body,count,n=>{controls.update(n);state.step=p.indices.length>1?p.indices[n]:idx;state.scrollPhase=n;if(idx===10){state.deleted=n===1;state.replaced=n===2}render()});
 actions.addEventListener("click",e=>{const b=e.target.closest("[data-lesson-action]");if(!b)return;e.stopPropagation();if(idx===10){moveTo(rec,rec.phase===1?2:1);return}lesson.onAction?.(state,b.dataset.lessonAction,b.dataset.value);render()});
 setPhase(rec,0);
}
function code(p){const models=p.stages.map(id=>stages.get(id)),body=el("div","story-body code-body"),panel=window.ConnectedCodePanels.create({...models[0],files:story.files[p.group]}),lane=el("div","resource-lane"),caption=el("div","phase-caption");let rec;
 const controls=phasebar(p.labels,i=>moveTo(rec,i));body.append(controls.bar,panel,lane,caption);
 const nodes=models[0].nodes.map(([title,sub])=>{const n=el("div","resource-node");n.append(el("strong","",title),el("span","",sub));lane.append(n);return n});
 rec=section(p,p.group==="static"?"Static provisioning · existing disk · historical example":"Dynamic provisioning · Longhorn",p.title,body,models.length,i=>{const s=models[i];controls.update(i);nodes.forEach((n,j)=>{n.classList.toggle("active",s.active.includes(j));n.querySelector("span").textContent=s.nodes[j][1];n.classList.toggle("pending",p.group==="static"?(j===2&&i===0||j===3&&i<3):(j===2&&i===0||j===3&&i<2))});caption.textContent=s.caption;panel.setFocus(s);requestAnimationFrame(()=>panel.redrawLinks())});setPhase(rec,0);
}
function table(p){const s=stages.get(p.stage),body=el("div","story-body comparison"),t=el("table","story-table"),head=el("thead"),tr=el("tr");s.headers.forEach(h=>tr.append(el("th","",h)));head.append(tr);t.append(head);const tbody=el("tbody"),rows=s.rows.map(row=>{const r=el("tr");row.forEach(c=>r.append(el("td","",c)));tbody.append(r);return r});t.append(tbody);const note=el("p","comparison-note",s.caption);let rec;const controls=phasebar(["What changes","What stays the same"],i=>moveTo(rec,i));body.append(controls.bar,t,note);rec=section(p,s.topic,s.title,body,2,n=>{controls.update(n);rows.forEach((r,i)=>r.classList.toggle("row-quiet",n===0?i>=2:i<2))});setPhase(rec,0)}
for(const p of story.designPlan){if(p.id==="why")opening(p);else if(p.kind==="original")original(p);else if(p.kind==="code")code(p);else table(p)}
const params=new URLSearchParams(location.search),initialView=params.get("view")==="slide"?"slide":"scroll";
deck=new Reveal(root,{embedded:true,view:initialView,scrollProgress:true,scrollLayout:"full",scrollSnap:false,scrollActivationWidth:0,width:1280,height:720,margin:.025,center:false,controls:false,progress:false,slideNumber:false,hash:false,transition:"fade",keyboard:true,touch:true,fragments:true});
function sync(){frame=0;const slide=deck.getCurrentSlide(),i=records.findIndex(r=>r.s===slide);if(i>=0)current=i;const rec=records[current];setPhase(rec,getPhase(rec.s));const offset=records.slice(0,current).reduce((n,r)=>n+r.count,0),total=records.reduce((n,r)=>n+r.count,0),step=offset+rec.phase+1;
 counter.textContent=step+" / "+total;header.querySelector("[data-nav=prev]").disabled=step===1;header.querySelector("[data-nav=next]").disabled=step===total;toggle.textContent=deck.isScrollView()?"Slide view":"Scroll view";toggle.setAttribute("aria-pressed",String(deck.isScrollView()));document.body.dataset.scrollMode=deck.isScrollView()?"scroll":"slide";
 records.forEach(r=>{r.s.querySelector(".cluster-story")?.setActive(r===rec);const svg=r.s.querySelector(".story-diagram svg");if(svg?.pauseAnimations){if(r===rec&&!reduce())svg.unpauseAnimations();else svg.pauseAnimations()}});
 rec.s.querySelector(".linked-code")?.redrawLinks();
 rec.s.querySelector(".cluster-story")?.refreshLayout();
}
function queueSync(){if(!frame)frame=requestAnimationFrame(sync)}
header.addEventListener("click",e=>{const b=e.target.closest("button");if(!b||!ready)return;if(b.dataset.nav)moveGlobal(b.dataset.nav==="next"?1:-1);if(b===toggle){const rec=records[current],n=rec.phase;deck.toggleScrollView();requestAnimationFrame(()=>{deck.layout();moveTo(rec,n)})}});
deck.on("slidechanged",queueSync);deck.on("fragmentshown",queueSync);deck.on("fragmenthidden",queueSync);deck.on("resize",queueSync);
deck.initialize().then(()=>{ready=true;new MutationObserver(queueSync).observe(root,{subtree:true,attributes:true,attributeFilter:["data-fragment"]});deck.getViewportElement().addEventListener("scroll",queueSync,{passive:true});document.fonts.ready.then(queueSync);new ResizeObserver(queueSync).observe(root);queueSync();document.body.dataset.ready="true"}).catch(e=>{document.body.dataset.ready="error";document.getElementById("scroll-error").hidden=false;document.getElementById("scroll-error").textContent=e.message;console.error(e)});window.StorageScrollDeck=deck;
})(window);
