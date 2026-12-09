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
function routeCode(p,q,obstacles,bounds,used=[],sameFile=false){
 // All coordinates are unscaled SVG units. Ports point outward from the field.
 const pad=4,ports=b=>[
  {x:b.right+pad,y:b.cy,side:"right"},{x:b.left-pad,y:b.cy,side:"left"},
  {x:(b.left+b.right)/2,y:b.top-pad,side:"top"},{x:(b.left+b.right)/2,y:b.bottom+pad,side:"bottom"}];
 const inside=(x,y,b)=>x>b.left+.05&&x<b.right-.05&&y>b.top+.05&&y<b.bottom-.05;
 const clear=(a,b)=>{if(Math.abs(a.x-b.x)>.01&&Math.abs(a.y-b.y)>.01)return false;
  if(a.x<bounds.left||b.x<bounds.left||a.x>bounds.right||b.x>bounds.right||a.y<bounds.top||b.y<bounds.top||a.y>bounds.bottom||b.y>bounds.bottom)return false;
  return !obstacles.some(o=>Math.abs(a.x-b.x)<.01?(a.x>o.left&&a.x<o.right&&Math.max(a.y,b.y)>o.top&&Math.min(a.y,b.y)<o.bottom):(a.y>o.top&&a.y<o.bottom&&Math.max(a.x,b.x)>o.left&&Math.min(a.x,b.x)<o.right));
 };
 const overlaps=(a,b)=>used.some(([c,d])=>Math.abs(a.x-b.x)<.01&&Math.abs(c.x-d.x)<.01&&Math.abs(a.x-c.x)<3&&Math.min(Math.max(a.y,b.y),Math.max(c.y,d.y))-Math.max(Math.min(a.y,b.y),Math.min(c.y,d.y))>8||Math.abs(a.y-b.y)<.01&&Math.abs(c.y-d.y)<.01&&Math.abs(a.y-c.y)<3&&Math.min(Math.max(a.x,b.x),Math.max(c.x,d.x))-Math.max(Math.min(a.x,b.x),Math.min(c.x,d.x))>8);
 let best=null,score=Infinity;
 const add=(pts)=>{pts=pts.filter((a,i)=>i===0||Math.abs(a.x-pts[i-1].x)+Math.abs(a.y-pts[i-1].y)>.05);for(let i=pts.length-2;i>0;i--)if(pts[i-1].x===pts[i].x&&pts[i].x===pts[i+1].x||pts[i-1].y===pts[i].y&&pts[i].y===pts[i+1].y)pts.splice(i,1);
  if(pts.length<2)return;let cost=(pts.length-2)*18;
  for(let i=1;i<pts.length;i++){if(!clear(pts[i-1],pts[i]))return;cost+=Math.abs(pts[i].x-pts[i-1].x)+Math.abs(pts[i].y-pts[i-1].y);if(overlaps(pts[i-1],pts[i]))cost+=900}
  if(cost<score){score=cost;best=pts}
 };
 for(const a of ports(p))for(const b of ports(q)){
  if(obstacles.some(o=>inside(a.x,a.y,o)||inside(b.x,b.y,o)))continue;
  // Respect port direction: the short approach cannot go back through its token.
  const exit=v=>v.side==="right"?{x:v.x+6,y:v.y}:v.side==="left"?{x:v.x-6,y:v.y}:v.side==="top"?{x:v.x,y:v.y-4}:{x:v.x,y:v.y+4};
  const u=exit(a),v=exit(b),xs=[(u.x+v.x)/2,u.x,v.x],ys=[(u.y+v.y)/2,u.y,v.y];
  // Candidate lanes adjacent to text, rather than at the outside of a panel.
  for(const o of obstacles){if(o.bottom>=Math.min(u.y,v.y)-25&&o.top<=Math.max(u.y,v.y)+25){xs.push(o.left-3,o.right+3)}if(o.right>=Math.min(u.x,v.x)-25&&o.left<=Math.max(u.x,v.x)+25)ys.push(o.top-2,o.bottom+2)}
  add([a,u,{x:v.x,y:u.y},v,b]);add([a,u,{x:u.x,y:v.y},v,b]);
  for(const x of new Set(xs))add([a,u,{x,y:u.y},{x,y:v.y},v,b]);
  for(const y of new Set(ys))add([a,u,{x:u.x,y},{x:v.x,y},v,b]);
 }
 return best;
}
let lastSignature="";
root.redrawLinks=()=>{if(!root.isConnected||!root.offsetWidth||!root.offsetHeight)return;const r=root.getBoundingClientRect(),sx=r.width/root.offsetWidth,sy=r.height/root.offsetHeight;if(!sx||!sy)return;
const rect=b=>({left:(b.left-r.left)/sx,right:(b.right-r.left)/sx,top:(b.top-r.top)/sy,bottom:(b.bottom-r.top)/sy,cy:(b.top+b.bottom-2*r.top)/(2*sy)});
const fields=new Map([...targets].map(([k,t])=>[k,rect(t.span.getBoundingClientRect())]));
const signature=JSON.stringify([root.offsetWidth,root.offsetHeight,links,[...fields].map(([k,b])=>[k,...Object.values(b).map(v=>Math.round(v*10)/10)])]);if(signature===lastSignature)return;lastSignature=signature;
const obstacles=[];
for(const panel of panels.values()){const title=panel.querySelector(".code-title");obstacles.push(rect(title.getBoundingClientRect()));const walker=document.createTreeWalker(panel.querySelector(".code-lines"),NodeFilter.SHOW_TEXT);let n;
 while(n=walker.nextNode()){const str=n.nodeValue;for(const m of str.matchAll(/\S+/g)){const range=document.createRange();range.setStart(n,m.index);range.setEnd(n,m.index+m[0].length);for(const box of range.getClientRects()){if(box.width>0&&box.height>0){const b=rect(box);obstacles.push({left:b.left-1.5,right:b.right+1.5,top:b.top+.6,bottom:b.bottom-.6})}}}}
}
for(const [k,b] of fields)if(targets.get(k).span.classList.contains("highlight"))obstacles.push({left:b.left-2,right:b.right+2,top:b.top-1,bottom:b.bottom+1});
svg.setAttribute("viewBox","0 0 "+root.offsetWidth+" "+root.offsetHeight);svg.innerHTML="<defs>"+window.StorageArchitecture.connector.arrowMarker(id,"#326ce5")+"</defs>";
const used=[];const bounds={left:2,right:root.offsetWidth-2,top:2,bottom:root.offsetHeight-2};
for(const l of links){const a=targets.get(l.from),b=targets.get(l.to);if(!a||!b)throw Error("Invalid link");const p=fields.get(l.from),q=fields.get(l.to);
 const matching=l.kind==="match"||/mode|size/.test(l.from)&&/mode|size/.test(l.to);
 // Manifest references point from the consumer to its declaration. Matching is symmetric.
 const reverse=!matching&&(/claim$/.test(l.from)&&/pod-claim/.test(l.to)||l.from==="sc-name"||/volume-name/.test(l.from)&&/mount-name/.test(l.to));
 const points=routeCode(reverse?q:p,reverse?p:q,obstacles,bounds,used,a.panel===b.panel);
 if(!points){root.dataset.routeFallback="true";continue}
 const d=points.map((v,i)=>(i?"L":"M")+v.x.toFixed(2)+" "+v.y.toFixed(2)).join(" ");
 for(let i=1;i<points.length;i++)used.push([points[i-1],points[i]]);
 const path=document.createElementNS(ns,"path");const attrs={d,fill:"none",stroke:"#326ce5","stroke-width":"1.8","stroke-dasharray":"5 4","stroke-linejoin":"round","stroke-linecap":"round"};if(!matching)attrs["marker-end"]="url(#"+id+")";for(const [k,v] of Object.entries(attrs))path.setAttribute(k,v);
 path.dataset.link=l.from+"--"+l.to;path.dataset.routeLength=String(Math.round(points.slice(1).reduce((n,v,i)=>n+Math.abs(v.x-points[i].x)+Math.abs(v.y-points[i].y),0)));svg.append(path);
}
root.dataset.routedLinks=String(svg.querySelectorAll("[data-link]").length);root.dataset.routeFallback=String(svg.querySelectorAll("[data-link]").length!==links.length);
};root.setFocus(model);return root}
window.ConnectedCodePanels={create};
})(window);
