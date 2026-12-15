
(()=>{"use strict";
const registry=window.ArchitectureCatalog,official=window.StorageOfficialIcons||{};
const colors={kubernetes:"#326CE5",longhorn:"#7555be",ceph:"#b94b42",aws:"#c66b16",s3:"#40843f",minio:"#a73559",network:"#287c89"};
const glyphs={container:'<rect x="3" y="5" width="18" height="14" rx="1"/><path d="M7 5v14m5-14v14m5-14v14"/>',plug:'<path d="M12 22v-5M7 8V2m10 6V2M2 8h20v2a7 7 0 0 1-7 7H9a7 7 0 0 1-7-7Z"/>',monitor:'<rect x="2" y="3" width="20" height="15" rx="2"/><path d="M8 22h8m-4-4v4"/>',folder:'<path d="M3 19V5h7l3 3h8v11Z"/>',cloud:'<path d="M6 17a5 5 0 1 1 1-10 6 6 0 0 1 11 2 4 4 0 1 1 0 8Z"/>',globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',key:'<circle cx="8" cy="8" r="5"/><path d="m12 12 9 9m-6-6 3-3m0 6 3-3"/>',bucket:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="m4 5 2 15a9 3 0 0 0 12 0l2-15"/>',file:'<path d="M5 3h9l5 5v13H5Z M14 3v5h5M8 12h8m-8 4h8"/>',trash:'<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>',packet:'<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M8 6v12m5-12v12"/>',router:'<circle cx="12" cy="12" r="9"/><path d="M5 12h14M12 5v14m-5-9-2 2 2 2m10-4 2 2-2 2m-7-7 2-2 2 2m-4 10 2 2 2-2"/>',switch:'<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M5 12h14m-9-3-3 3 3 3m4-6 3 3-3 3"/>',};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

// Shared connector geometry for both legacy and catalog-based scenes.
// All values are in SVG viewBox units, independent of active-state stroke width.
const ARROW={width:12,height:10,refX:14,refY:5,shaftTrim:7,maxStroke:3.2,packetEndClearance:2};
function pathLength(d){
 if(typeof document!=="undefined"){
  try{const p=document.createElementNS("http://www.w3.org/2000/svg","path");p.setAttribute("d",d);const n=p.getTotalLength();if(Number.isFinite(n)&&n>0)return n}catch(_){}
 }
 // Deterministic fallback for the absolute orthogonal/linear paths in the current deck.
 const t=String(d).match(/[A-Za-z]|[-+]?(?:\d*\.?\d+)(?:[eE][-+]?\d+)?/g)||[];let i=0,x=0,y=0,total=0;
 while(i<t.length){const cmd=t[i++];let nx=x,ny=y;
  if(cmd==="M"||cmd==="L"){nx=Number(t[i++]);ny=Number(t[i++])}
  else if(cmd==="H")nx=Number(t[i++]);else if(cmd==="V")ny=Number(t[i++]);else return 0;
  if(!Number.isFinite(nx)||!Number.isFinite(ny))return 0;
  if(cmd!=="M")total+=Math.hypot(nx-x,ny-y);x=nx;y=ny;
 }
 return total;
}
function arrowMarker(id,color,cls=""){
 return '<marker id="'+esc(id)+'"'+(cls?' class="'+esc(cls)+'"':'')+' viewBox="0 0 12 10" refX="'+ARROW.refX+'" refY="'+ARROW.refY+'" markerWidth="'+ARROW.width+'" markerHeight="'+ARROW.height+'" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0 0 L12 5 L0 10 Z"'+(color?' fill="'+esc(color)+'"':'')+'/></marker>';
}
function shaftPattern(length,dashed=false,on=9,off=7){
 const visible=Math.max(0,length-ARROW.shaftTrim);
 if(!dashed||visible<=on+off)return [visible,length+ARROW.width].map(n=>n.toFixed(3)).join(" ");
 // Distribute complete dashes across the visible shaft; end with a dash under the arrow base.
 const count=Math.max(1,Math.round((visible+off)/(on+off)));
 const dash=(visible-(count-1)*off)/count;
 if(dash<=0)return [visible,length+ARROW.width].map(n=>n.toFixed(3)).join(" ");
 const parts=[];for(let i=0;i<count;i++){parts.push(dash);parts.push(i===count-1?length+ARROW.width:off)}
 return parts.map(n=>n.toFixed(3)).join(" ");
}
function wireAttrs(d,dashed=false,on=9,off=7){
 const n=pathLength(d);
 // The marker remains anchored to the original endpoint. The painted shaft ends
 // inside the triangle, so the rectangular shaft cannot blunt or protrude past its tip.
 return ' style="stroke-linecap:butt;stroke-dasharray:'+shaftPattern(n,dashed,on,off)+'"';
}
function packet(d,color="var(--wire)",duration,options={}){
 const n=pathLength(d);
 // The marker tip is 2 units before the geometric endpoint (refX 14, tip 12).
 // Travel the complete visible route, including both end segments and bends.
 const start=0,end=n-ARROW.packetEndClearance;
 if(end<=4)return "";
 const travel=end-start;
 const dur=Math.max(.35,Number(duration)>0?Number(duration):travel/105);
 const scale=Math.max(.65,Math.min(2,Number(options.scale)||1));
 const spacing=Math.max(30*scale,Number(options.spacing)||62);
 const count=Math.max(1,Math.min(16,Math.round(travel/spacing)));
 const lanes=travel>=28?Math.max(2,count):count;
 const fade=Math.min(.12,3/travel);
 const points='0;'+(end/n).toFixed(8);
 return Array.from({length:lanes},(_,i)=>{
  const phase=-(i+.5)*dur/lanes;
  const clock=' begin="'+phase.toFixed(5)+'s" dur="'+dur.toFixed(5)+'s" repeatCount="indefinite"';
  return '<g class="connector-payload" style="color:'+esc(color)+'" opacity="0" aria-hidden="true"><circle r="'+(8*scale)+'" fill="currentColor" opacity=".17"/><circle r="'+(5*scale)+'" fill="#fff" stroke="currentColor" stroke-width="'+(1.8*scale)+'"/><circle r="'+(2*scale)+'" fill="currentColor"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;'+fade.toFixed(6)+';'+(1-fade).toFixed(6)+';1"'+clock+'/><animateMotion'+clock+' calcMode="linear" keyTimes="0;1" keyPoints="'+points+'" rotate="auto" path="'+esc(d)+'"/></g>';
 }).join("");
}
const connector={geometry:ARROW,pathLength,shaftPattern,arrowMarker,wireAttrs,packet};

function image(type,x,y,size,root="./"){const d=registry[type];if(!d)throw Error("Unknown component: "+type);const asset=official[d[3]],color=colors[d[1]]||colors.kubernetes;const attrs='x="'+x+'" y="'+y+'" width="'+size+'" height="'+size+'" style="width:'+size+'px;height:'+size+'px;color:'+color+'"';if(asset)return '<image href="'+esc(root+asset)+'" x="'+x+'" y="'+y+'" width="'+size+'" height="'+size+'" preserveAspectRatio="xMidYMid meet"/>';
return glyphs[d[2]]?'<svg '+attrs+' viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+glyphs[d[2]]+'</svg>':window.StorageIcons(d[2],attrs)}
function label(x,y,t,cls="arch-label",anchor="start",maxWidth){const nominal=cls==="arch-sub"?14:cls==="arch-boundary-title"?16:18;const estimated=String(t).length*nominal*.55;const fit=maxWidth&&estimated>maxWidth?' style="font-size:'+Math.max(12,nominal*maxWidth/estimated).toFixed(1)+'px"':"";return '<text class="'+cls+'" x="'+x+'" y="'+y+'" text-anchor="'+anchor+'"'+fit+'>'+esc(t)+'</text>'}

// Shared measured label layout. Coordinates are SVG design units, not screen pixels.
// Every renderer must reserve an icon lane before measuring text.
const LABEL={gap:14,rowGap:5,padX:14,padY:8};
function labelBlock(o){
 const {x,y,w,h,rows}=o,padX=o.padX??(w<190?9:LABEL.padX),padY=o.padY??(h<60?6:LABEL.padY);
 const gap=o.gap??LABEL.gap,right=o.right??padX;
 const size=o.icon?Math.min(o.iconSize??(w<190?26:34),h-2*padY,w*.26):0;
 const left=x+padX+(size?size+gap:0),limit=x+w-right,cx=(left+limit)/2;
 let q='<g class="arch-label-layout" data-label-block="" data-x="'+x+'" data-y="'+y+'" data-w="'+w+'" data-h="'+h+'" data-left="'+left+'" data-right="'+limit+'" data-pad-y="'+padY+'" data-gap="'+gap+'">';
 if(size)q+='<g data-label-icon="" aria-hidden="true">'+o.icon(x+padX,y+(h-size)/2,size)+'</g>';
 rows.forEach((row,i)=>{
  const font=row.size??24,min=row.min??Math.max(14,font-4);
  q+='<g data-label-row="" data-full="'+esc(row.text)+'" data-size="'+font+'" data-min="'+min+'" data-wrap="'+(row.wrap!==false)+'">';
  if(row.badge)q+='<rect data-label-badge="" fill="'+esc(row.badge)+'" rx="6" x="'+left+'" y="'+(y+h*.55)+'" width="'+(limit-left)+'" height="'+(font+6)+'"/>';
  q+='<text x="'+cx+'" y="'+(y+h*(i+1)/(rows.length+1)+font*.3)+'" text-anchor="middle" fill="'+esc(row.color??"var(--scene-ink)")+'" style="font-size:'+font+'px;font-weight:'+(row.weight??(i===0?650:400))+'">'+esc(row.text)+'</text></g>';
 });
 return q+'</g>';
}
function setMeasuredLines(text,lines,size,x=0,y=0){
 text.style.fontSize=size+"px";text.setAttribute("x",x);text.setAttribute("y",y);text.replaceChildren();
 lines.forEach((line,i)=>{const span=document.createElementNS("http://www.w3.org/2000/svg","tspan");span.setAttribute("x",x);span.setAttribute("y",y+i*size*1.14);span.textContent=line;text.append(span)});
}
function measureLabel(row,maxWidth){
 const text=row.querySelector("text"),full=row.dataset.full,preferred=Number(row.dataset.size),min=Number(row.dataset.min),badge=row.querySelector("[data-label-badge]");
 const padX=badge?9:0,padY=badge?3:0,available=maxWidth-2*padX;
 const words=full.trim().split(/\s+/),variants=[];
 function measure(lines,size){
  setMeasuredLines(text,lines,size);
  const b=text.getBBox();return {lines,size,b:{x:b.x,y:b.y,width:b.width,height:b.height},height:b.height+2*padY,padX,padY,score:size/preferred-.06*(lines.length-1)};
 }
 for(let size=preferred;size>=min-.01;size-=1){
  const one=measure([full],size);
  if(one.b.height<=0)return null;
  if(one.b.width<=available+.01)variants.push(one);
  else if(row.dataset.wrap==="true"&&words.length>1){
   let best=null;
   for(let cut=1;cut<words.length;cut++){
    const v=measure([words.slice(0,cut).join(" "),words.slice(cut).join(" ")],size);
    if(v.b.width<=available+.01&&(!best||v.b.width<best.b.width))best=v;
   }
   if(best)variants.push(best);
  }
 }
 return variants;
}
function fitLabelBlock(g){
 const x=Number(g.dataset.x),y=Number(g.dataset.y),w=Number(g.dataset.w),h=Number(g.dataset.h),left=Number(g.dataset.left),right=Number(g.dataset.right),padY=Number(g.dataset.padY),rows=[...g.querySelectorAll("[data-label-row]")];
 const maxHeight=h-2*padY,available=right-left;
 const options=rows.map(row=>measureLabel(row,available));
 if(options.some(v=>v===null)){g.dataset.layoutReady="false";return false}
 let best=null;
 function choose(i,selected,height,score){
  if(height>maxHeight+.01)return;
  if(i===rows.length){if(!best||score>best.score)best={selected:[...selected],height,score};return}
  for(const c of options[i])choose(i+1,[...selected,c],height+c.height+(i?LABEL.rowGap:0),score+c.score);
 }
 choose(0,[],0,0);
 if(!best){
  // Never claim a cramped component passed. The QA gate requires reflow,
  // more space or a different diagram if no readable arrangement fits.
  g.dataset.layoutReady="false";g.dataset.layoutError="No readable arrangement fits reserved label lane";
  rows.forEach((row,i)=>setMeasuredLines(row.querySelector("text"),[row.dataset.full],Number(row.dataset.min),(left+right)/2,y+h*(i+1)/(rows.length+1)));
  return false;
 }
 let top=y+(h-best.height)/2;
 rows.forEach((row,i)=>{
  const c=best.selected[i],text=row.querySelector("text"),badge=row.querySelector("[data-label-badge]");
  const tx=(left+right)/2-(c.b.x+c.b.width/2),ty=top+c.padY-c.b.y;
  setMeasuredLines(text,c.lines,c.size,tx,ty);
  const b=text.getBBox();
  if(badge){badge.setAttribute("x",b.x-c.padX);badge.setAttribute("y",b.y-c.padY);badge.setAttribute("width",b.width+2*c.padX);badge.setAttribute("height",b.height+2*c.padY)}
  top+=c.height+LABEL.rowGap;
 });
 delete g.dataset.layoutError;g.dataset.layoutReady="true";return true;
}
function layoutLabels(svg){
 if(!svg||!svg.isConnected||!svg.getBoundingClientRect().width)return;
 for(const g of svg.querySelectorAll("[data-label-block]"))fitLabelBlock(g);
}
const sceneObservers=new WeakMap();
function mountScene(container,markup){
 sceneObservers.get(container)?.disconnect();
 container.innerHTML=markup;
 const svg=container.querySelector("svg.diagram")||container.querySelector("svg");
 if(!svg)return;
 let pending=false;
 const run=()=>{pending=false;if(svg.isConnected)layoutLabels(svg)};
 const schedule=()=>{if(!pending&&svg.isConnected){pending=true;requestAnimationFrame(run)}};
 run();schedule();document.fonts?.ready.then(schedule);
 if(typeof ResizeObserver!=="undefined"){const observer=new ResizeObserver(schedule);observer.observe(svg);sceneObservers.set(container,observer)}
}

function isBoundary(o){return o.boundary??registry[o.type]?.[4]==="boundary"}
function component(o,root){const d=registry[o.type];if(!d)throw Error("Unknown component: "+o.type);const x=o.x,y=o.y,w=o.w||230,h=o.h||76,t=o.label||d[0],status=o.status||"normal",color=colors[d[1]]||colors.kubernetes,boundary=isBoundary(o),muted=o.active===false;
 const cls="arch-component "+(boundary?"arch-boundary":"arch-node")+" "+(muted?"arch-muted":"")+" "+(status==="failed"?"arch-failed":status==="active"?"arch-active":"");
 let q='<g class="'+cls+'" data-component="'+esc(o.id||o.type)+'" style="--component-color:'+color+'"><title>'+esc(t+(o.sub?" — "+o.sub:""))+'</title>';
 if(boundary){
  q+='<rect class="arch-boundary-box" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="5"/>';
  q+=labelBlock({x,y,w,h:Math.min(h,40),padX:12,padY:5,iconSize:28,gap:12,icon:(ix,iy,z)=>image(o.type,ix,iy,z,root),rows:[{text:t,size:16,min:14,color:"var(--scene-ink)",weight:650}]});
 }else{
  q+='<rect class="arch-node-box" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="5"/>';
  const rows=[{text:t,size:o.titleSize??18,min:14,color:"var(--scene-ink)",weight:650}];
  if(o.sub)rows.push({text:o.sub,size:o.subSize??14,min:12,color:"var(--scene-muted)",weight:400});
  q+=labelBlock({x,y,w,h,iconSize:o.iconSize??(w<190?26:32),gap:o.iconGap??12,right:18,icon:(ix,iy,z)=>image(o.type,ix,iy,z,root),rows});
  if(status==="failed")q+=label(x+w-10,y+19,"×","arch-failure-mark","end");if(status==="active")q+='<circle class="arch-active-mark" cx="'+(x+w-11)+'" cy="'+(y+11)+'" r="4"/>';
 }
 return q+"</g>";
}
function flow(o){const kinds={management:"management",data:"data",response:"response",failure:"failure",recovery:"recovery",hash:"hash"};const kind=kinds[o.kind]||"data",active=o.active!==false,cls="arch-flow arch-flow-"+kind+(active?"":" arch-flow-idle");
 let q='<g class="'+cls+'"'+(o.id?' data-flow-id="'+esc(o.id)+'"':'')+(o.layer?' data-flow-layer="'+esc(o.layer)+'"':'')+'><path class="arch-wire" d="'+esc(o.path)+'"'+wireAttrs(o.path,kind==="management",7,5)+' marker-end="url(#arch-arrow-'+(active?kind:"idle")+')"/>';
 if(active&&o.animated!==false)q+=packet(o.path,"var(--wire)",o.duration);
 if(o.label&&o.lx!==undefined)q+=label(o.lx,o.ly,o.label,"arch-flow-label","middle");
 return q+"</g>";
}
function defs(){return '<defs>'+["management","data","response","failure","recovery","hash","idle"].map(k=>arrowMarker("arch-arrow-"+k,null,"arch-marker-"+k)).join("")+'</defs>'}
function legend(items,x=24,y=490){return '<g class="arch-legend">'+items.map((i,n)=>{let xx=x+n*230;return '<g class="arch-flow arch-flow-'+esc(i.kind)+'"><path class="arch-wire" d="M'+xx+' '+y+'h36"/>'+label(xx+45,y+5,i.label,"arch-sub")+'</g>'}).join("")+"</g>"}
// Semantic visibility: omitted relationships are not rendered, even as grey lines.
// A scene may supply local geometry, while stable IDs preserve source identity.

// Orthogonal route audit: independent relationships may not overlap or
// intersect unless the model explicitly describes an intentional junction.
function routeSegments(d){
 const t=String(d).match(/[A-Za-z]|[-+]?(?:\d*\.?\d+)(?:[eE][-+]?\d+)?/g)||[];
 let i=0,x=0,y=0;const out=[];
 while(i<t.length){const cmd=t[i++];let nx=x,ny=y;
  if(cmd==="M"||cmd==="L"){nx=Number(t[i++]);ny=Number(t[i++])}
  else if(cmd==="H")nx=Number(t[i++]);else if(cmd==="V")ny=Number(t[i++]);else return null;
  if(!Number.isFinite(nx)||!Number.isFinite(ny))return null;
  if(cmd!=="M"&&(x!==nx||y!==ny)){
   if(x!==nx&&y!==ny)return null;
   out.push({axis:y===ny?"h":"v",fixed:y===ny?y:x,lo:y===ny?Math.min(x,nx):Math.min(y,ny),hi:y===ny?Math.max(x,nx):Math.max(y,ny)});
  }
  x=nx;y=ny;
 }
 return out;
}
function auditOrthogonalRoutes(flows,{clearance=4}={}){
 const issues=[],routes=flows.map(f=>({...f,segments:routeSegments(f.path)}));
 for(const f of routes)if(!f.segments)issues.push((f.id||f.path)+": unsupported route geometry");
 for(let i=0;i<routes.length;i++)for(let j=i+1;j<routes.length;j++){
  const a=routes[i],b=routes[j];
  if(a.junction&&a.junction===b.junction)continue;
  if(!a.segments||!b.segments)continue;
  let collision=false;
  for(const s of a.segments)for(const t of b.segments){
   if(s.axis===t.axis){
    if(Math.abs(s.fixed-t.fixed)<clearance&&Math.min(s.hi,t.hi)-Math.max(s.lo,t.lo)>.01)collision=true;
   }else{
    const h=s.axis==="h"?s:t,v=s.axis==="v"?s:t;
    if(v.fixed>=h.lo&&v.fixed<=h.hi&&h.fixed>=v.lo&&h.fixed<=v.hi)collision=true;
   }
  }
  if(collision)issues.push((a.id||a.path)+" / "+(b.id||b.path)+": overlapping or intersecting independent paths");
 }
 return issues;
}

function selectScene(model,{nodeIds=null,layers=null,animate=true}={}){
 const ids=nodeIds?new Set(nodeIds):null,allowed=layers?new Set(layers):null;
 const nodes=(model.nodes||[]).filter(n=>!ids||ids.has(n.id));
 const visible=new Set(nodes.map(n=>n.id));
 const flows=(model.flows||[]).filter(f=>(!allowed||allowed.has(f.layer||f.kind))&&(!f.from||visible.has(f.from))&&(!f.to||visible.has(f.to))).map(f=>({...f,animated:animate&&f.animated!==false}));
 return {...model,nodes,flows};
}
function render(model,root="./"){const size=model.viewBox||[0,0,1200,510],nodes=model.nodes||[],flows=model.flows||[];return '<svg class="diagram architecture-scene"'+(model.sceneId?' data-scene="'+esc(model.sceneId)+'"':'')+' xmlns="http://www.w3.org/2000/svg" viewBox="'+size.join(" ")+'" role="img" aria-label="'+esc(model.title||"Architecture")+'">'+defs()+nodes.filter(isBoundary).map(n=>component(n,root)).join("")+[...flows].sort((a,b)=>Number(a.active!==false)-Number(b.active!==false)).map(flow).join("")+nodes.filter(n=>!isBoundary(n)).map(n=>component(n,root)).join("")+(model.legend?legend(model.legend,model.legendX,model.legendY):"")+'</svg>'}
window.StorageArchitecture={registry,colors,render,component,flow,legend,image,escape:esc,connector,labelBlock,layoutLabels,mountScene,selectScene,auditOrthogonalRoutes};
})();
