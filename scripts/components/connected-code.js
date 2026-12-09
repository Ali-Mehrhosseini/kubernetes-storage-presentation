(function codePanels(window){"use strict";
const ns="http://www.w3.org/2000/svg";let serial=0;
function elem(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
function create(model){
const root=elem("div","linked-code"),grid=elem("div","linked-grid"),svg=document.createElementNS(ns,"svg"),id="code-arrow-"+(++serial),targets=new Map(),panels=new Map();let links=[];
svg.classList.add("linked-wires");svg.setAttribute("aria-hidden","true");root.append(grid,svg);
for(const file of model.files){const panel=elem("div","code-window");panel.style.flex=String(file.weight);panel.dataset.file=file.id;panels.set(file.id,panel);const title=elem("div","code-title");title.append(elem("span","code-dots","● ● ●"),elem("span","",file.name));const pre=elem("pre","code-lines");pre.setAttribute("aria-label",file.name);file.lines.forEach((line,i)=>{const row=elem("span","code-line");let p=0;const fields=file.fields.filter(f=>f.line===i).map(f=>({...f,start:line.indexOf(f.token)})).sort((a,b)=>a.start-b.start);
function syntax(s,start){const c=line.indexOf(":");if(c>=start&&c<start+s.length){row.append(elem("span","code-key",s.slice(0,c-start+1)),elem("span","code-value",s.slice(c-start+1)))}else row.append(elem("span",c>=0&&start<=c?"code-key":"code-value",s))}
for(const f of fields){if(f.start<p)throw Error("Invalid field "+f.id);syntax(line.slice(p,f.start),p);const span=elem("span","code-field",f.token);span.dataset.field=f.id;row.append(span);targets.set(f.id,{span,panel,row});p=f.start+f.token.length}syntax(line.slice(p),p);pre.append(row)});panel.append(title,pre);grid.append(panel)}
// Layout first, then route. Cross-file links use only the inter-panel gutter.
// The highlighted row is the port, so no connector has to cross the YAML key.
let lastSignature="";
const palette=["#326ce5","#8053c6","#16804a","#087f8c"];
function linkInfo(l,i){
 const matching=l.kind==="match"||/mode|size/.test(l.from)&&/mode|size/.test(l.to);
 const reverse=!matching&&(/claim$/.test(l.from)&&/pod-claim/.test(l.to)||l.from==="sc-name"||/volume-name/.test(l.from)&&/mount-name/.test(l.to));
 const color=/mode/.test(l.from)?palette[0]:/size/.test(l.from)?palette[1]:/claim|sc-name/.test(l.from)?palette[2]:palette[3];
 return {l,matching,source:targets.get(reverse?l.to:l.from),target:targets.get(reverse?l.from:l.to),color};
}
root.setFocus=(focus)=>{
 links=focus.links||[];const selected=new Set([...(focus.highlight||[]),...links.flatMap(l=>[l.from,l.to])]);
 for(const [k,t] of targets){t.span.classList.toggle("highlight",selected.has(k));t.span.style.removeProperty("--link-color");t.row.classList.remove("linked-row");t.row.style.removeProperty("--link-color");}
 for(const [i,l] of links.entries()){const info=linkInfo(l,i);for(const t of [info.source,info.target]){if(!t)throw Error("Invalid link");t.row.classList.add("linked-row");t.row.style.setProperty("--link-color",info.color);t.span.style.setProperty("--link-color",info.color);}}
 for(const panel of panels.values())panel.classList.toggle("focused",Array.from(selected).some(k=>targets.get(k)?.panel===panel));
 lastSignature="";root.redrawLinks();
};
root.fitCode=()=>{
 if(!root.isConnected||!root.offsetWidth)return;
 const items=[...panels.values()].map(panel=>({panel,pre:panel.querySelector(".code-lines"),title:panel.querySelector(".code-title")}));
 if(items.some(({panel})=>!panel.clientWidth||!panel.clientHeight))return;
 for(let size=21;size>=13;size--){
  for(const {pre} of items){pre.style.fontSize=size+"px";pre.style.lineHeight=Math.round(size*1.28)+"px";for(const row of pre.querySelectorAll(".code-line"))row.style.minHeight=Math.round(size*1.28)+"px";}
  if(items.every(({panel,pre,title})=>pre.scrollHeight<=panel.clientHeight-title.offsetHeight+1&&pre.scrollWidth<=pre.clientWidth+1))break;
 }
 for(const {panel,pre,title} of items)panel.dataset.codeFits=String(pre.scrollHeight<=panel.clientHeight-title.offsetHeight+1&&pre.scrollWidth<=pre.clientWidth+1);
};
root.redrawLinks=()=>{
 if(!root.isConnected||!root.offsetWidth||!root.offsetHeight)return;
 const r=root.getBoundingClientRect(),sx=r.width/root.offsetWidth,sy=r.height/root.offsetHeight;if(!sx||!sy)return;
 const rect=b=>({left:(b.left-r.left)/sx,right:(b.right-r.left)/sx,top:(b.top-r.top)/sy,bottom:(b.bottom-r.top)/sy,cy:(b.top+b.bottom-2*r.top)/(2*sy)});
 const box=e=>rect(e.getBoundingClientRect());
 const signature=JSON.stringify([root.offsetWidth,root.offsetHeight,links,[...targets].map(([k,t])=>[k,...Object.values(box(t.span)).map(v=>Math.round(v*10)/10)])]);if(signature===lastSignature)return;lastSignature=signature;
 svg.setAttribute("viewBox","0 0 "+root.offsetWidth+" "+root.offsetHeight);
 svg.innerHTML="<defs>"+palette.map((c,i)=>'<marker id="'+id+'-'+i+'" viewBox="0 0 8 8" refX="8" refY="4" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L8 4L0 8Z" fill="'+c+'"/></marker>').join("")+"</defs>";
 const info=links.map(linkInfo),groups=new Map();
 const textRight=row=>{let max=box(row).left;const range=document.createRange();range.selectNodeContents(row);for(const br of range.getClientRects())if(br.width>0)max=Math.max(max,rect(br).right);return max};
 for(const item of info){
  const {source,target}=item;
  if(source.panel===target.panel)continue;
  const left=box(source.panel).left<box(target.panel).left?source:target,right=left===source?target:source;
  const key=left.panel.dataset.file+"--"+right.panel.dataset.file;
  if(!groups.has(key))groups.set(key,[]);groups.get(key).push(item);
 }
 for(const item of info){
  const {l,source,target,matching,color}=item;const p=box(source.span),q=box(target.span),ap=box(source.panel),bp=box(target.panel);let pts,kind;
  if(source.panel===target.panel){
   const rows=[...source.panel.querySelectorAll(".code-line")],i=rows.indexOf(source.row),j=rows.indexOf(target.row);
   const maxRight=Math.max(...rows.slice(Math.min(i,j),Math.max(i,j)+1).map(textRight));
   const x=Math.min(ap.right-8,maxRight+20);
   const a=textRight(source.row)+5,b=textRight(target.row)+5;
   // A compact rail stays to the right of every intervening line, including wrapped text.
   if(x<Math.max(a,b)+5){root.dataset.routeFallback="true";continue}
   pts=[[a,p.cy],[x,p.cy],[x,q.cy],[b,q.cy]];kind="local";
  }else{
   const left=ap.left<bp.left?source:target,right=left===source?target:source;
   const lp=box(left.panel),rp=box(right.panel),key=left.panel.dataset.file+"--"+right.panel.dataset.file,group=groups.get(key);
   const slot=group.indexOf(item),mid=lp.right+(rp.left-lp.right)*(slot+1)/(group.length+1);
   const a=source===left?ap.right:ap.left,b=target===left?bp.right:bp.left;
   pts=Math.abs(p.cy-q.cy)<1.5?[[a,p.cy],[b,p.cy]]:[[a,p.cy],[mid,p.cy],[mid,q.cy],[b,q.cy]];kind="gutter";
  }
  const clean=pts.filter((v,i)=>!i||Math.abs(v[0]-pts[i-1][0])+Math.abs(v[1]-pts[i-1][1])>.1);
  const d=clean.map((v,i)=>(i?"L":"M")+v[0].toFixed(2)+" "+v[1].toFixed(2)).join(" ");
  const path=document.createElementNS(ns,"path");const attrs={d,fill:"none",stroke:color,"stroke-width":"2.2","stroke-linejoin":"round","stroke-linecap":"round"};
  if(matching)attrs["stroke-dasharray"]="5 4";else attrs["marker-end"]="url(#"+id+"-"+palette.indexOf(color)+")";
  for(const [k,v] of Object.entries(attrs))path.setAttribute(k,v);
  path.dataset.link=l.from+"--"+l.to;path.dataset.routeKind=kind;path.dataset.routePoints=JSON.stringify(clean);path.dataset.routeLength=String(Math.round(clean.slice(1).reduce((n,v,i)=>n+Math.abs(v[0]-clean[i][0])+Math.abs(v[1]-clean[i][1]),0)));svg.append(path);
  // Matching uses identical end dots; references have a clear arrow at the declaration.
  for(const v of matching?[clean[0],clean.at(-1)]:[clean[0]]){const dot=document.createElementNS(ns,"circle");dot.setAttribute("cx",v[0]);dot.setAttribute("cy",v[1]);dot.setAttribute("r","3");dot.setAttribute("fill",color);svg.append(dot)}
 }
 root.dataset.routedLinks=String(svg.querySelectorAll("[data-link]").length);root.dataset.routeFallback=String(svg.querySelectorAll("[data-link]").length!==links.length);
};root.setFocus(model);return root}
window.ConnectedCodePanels={create};
})(window);
