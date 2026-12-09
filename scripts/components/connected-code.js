(function codePanels(window){"use strict";
const ns="http://www.w3.org/2000/svg";let serial=0;
function elem(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
function create(model){
const root=elem("div","linked-code"),grid=elem("div","linked-grid"),svg=document.createElementNS(ns,"svg"),id="code-arrow-"+(++serial),targets=new Map(),panels=new Map();let links=[];
svg.classList.add("linked-wires");svg.setAttribute("aria-hidden","true");root.append(grid,svg);
for(const file of model.files){const panel=elem("div","code-window");panel.style.flex=String(file.weight);panel.dataset.file=file.id;panels.set(file.id,panel);const title=elem("div","code-title");title.append(elem("span","code-dots","● ● ●"),elem("span","",file.name));const pre=elem("pre","code-lines");pre.setAttribute("aria-label",file.name);file.lines.forEach((line,i)=>{const row=elem("span","code-line");let p=0;const fields=file.fields.filter(f=>f.line===i).map(f=>({...f,start:line.indexOf(f.token)})).sort((a,b)=>a.start-b.start);
function syntax(s,start){const c=line.indexOf(":");if(c>=start&&c<start+s.length){row.append(elem("span","code-key",s.slice(0,c-start+1)),elem("span","code-value",s.slice(c-start+1)))}else row.append(elem("span",c>=0&&start<=c?"code-key":"code-value",s))}
for(const f of fields){if(f.start<p)throw Error("Invalid field "+f.id);syntax(line.slice(p,f.start),p);const span=elem("span","code-field",f.token);span.dataset.field=f.id;row.append(span);targets.set(f.id,{span,panel});p=f.start+f.token.length}syntax(line.slice(p),p);pre.append(row)});panel.append(title,pre);grid.append(panel)}
root.setFocus=(focus)=>{links=focus.links||[];const selected=new Set([...(focus.highlight||[]),...links.flatMap(l=>[l.from,l.to])]);for(const [k,t] of targets){t.span.classList.toggle("highlight",selected.has(k))}for(const panel of panels.values()){panel.classList.toggle("focused",Array.from(selected).some(k=>targets.get(k)?.panel===panel))}root.redrawLinks()};
root.fitCode=()=>{if(!root.isConnected||!root.offsetWidth)return;
 for(const panel of panels.values()){const pre=panel.querySelector(".code-lines"),title=panel.querySelector(".code-title");if(!panel.clientWidth||!panel.clientHeight)continue;const rows=[...pre.querySelectorAll(".code-line")],maxHeight=panel.clientHeight-title.offsetHeight;
 pre.style.whiteSpace="pre-wrap";pre.style.overflowWrap="anywhere";
 for(let size=21;size>=15;size--){pre.style.fontSize=size+"px";pre.style.lineHeight=Math.round(size*1.25)+"px";for(const row of rows)row.style.minHeight=Math.round(size*1.25)+"px";if(pre.scrollHeight<=maxHeight+1&&pre.scrollWidth<=pre.clientWidth+1)break}
 panel.dataset.codeFits=String(pre.scrollHeight<=maxHeight+1&&pre.scrollWidth<=pre.clientWidth+1);
 }
};
root.redrawLinks=()=>{if(!root.isConnected||!root.offsetWidth||!root.offsetHeight)return;const r=root.getBoundingClientRect(),sx=r.width/root.offsetWidth,sy=r.height/root.offsetHeight;if(!sx||!sy)return;
const rect=e=>{const b=e.getBoundingClientRect();return {left:(b.left-r.left)/sx,right:(b.right-r.left)/sx,top:(b.top-r.top)/sy,bottom:(b.bottom-r.top)/sy,cy:(b.top+b.bottom-2*r.top)/(2*sy)}};
svg.setAttribute("viewBox","0 0 "+root.offsetWidth+" "+root.offsetHeight);svg.innerHTML="<defs>"+window.StorageArchitecture.connector.arrowMarker(id,"#326ce5")+"</defs>";
for(const [i,l] of links.entries()){const a=targets.get(l.from),b=targets.get(l.to);if(!a||!b)throw Error("Invalid link");const p=rect(a.span),q=rect(b.span),ap=rect(a.panel),bp=rect(b.panel),lane=rect(grid).bottom+12+i*9;let d;
// Exit after the last visible token; approach the target's right edge.
// No data-path animation: these connectors represent matching or references.
if(root.classList.contains("progressive-code")&&a.panel!==b.panel&&Math.abs(p.cy-q.cy)<3&&p.right<q.left)d=`M${p.right+5} ${p.cy}H${q.left-4}`;
else if(a.panel===b.panel)d=`M${p.right+5} ${p.cy}H${ap.right+10}V${q.cy}H${q.right+5}`;
else d=`M${p.right+5} ${p.cy}H${ap.right+10}V${lane}H${bp.right+10}V${q.cy}H${q.right+5}`;
const path=document.createElementNS(ns,"path");for(const [k,v] of Object.entries({d,fill:"none",stroke:"#326ce5","stroke-width":"2","stroke-dasharray":"6 5","marker-end":"url(#"+id+")"}))path.setAttribute(k,v);path.dataset.link=l.from+"--"+l.to;svg.append(path)}
};root.setFocus(model);return root}
window.ConnectedCodePanels={create};
})(window);
