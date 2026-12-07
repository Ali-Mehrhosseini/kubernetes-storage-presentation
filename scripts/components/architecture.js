
(()=>{"use strict";
const registry=window.ArchitectureCatalog,official=window.StorageOfficialIcons||{};
const colors={kubernetes:"#326CE5",longhorn:"#7555be",ceph:"#b94b42",aws:"#c66b16",s3:"#40843f",minio:"#a73559",network:"#287c89"};
const glyphs={container:'<rect x="3" y="5" width="18" height="14" rx="1"/><path d="M7 5v14m5-14v14m5-14v14"/>',plug:'<path d="M12 22v-5M9 8V3m6 5V3M7 8h10v4a5 5 0 0 1-10 0Z"/>',monitor:'<rect x="2" y="3" width="20" height="15" rx="2"/><path d="M8 22h8m-4-4v4"/>',folder:'<path d="M3 19V5h7l3 3h8v11Z"/>',cloud:'<path d="M6 17a5 5 0 1 1 1-10 6 6 0 0 1 11 2 4 4 0 1 1 0 8Z"/>',globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',key:'<circle cx="8" cy="8" r="5"/><path d="m12 12 9 9m-6-6 3-3m0 6 3-3"/>',bucket:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="m4 5 2 15a9 3 0 0 0 12 0l2-15"/>',file:'<path d="M5 3h9l5 5v13H5Z M14 3v5h5M8 12h8m-8 4h8"/>',trash:'<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>',packet:'<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M8 6v12m5-12v12"/>',router:'<circle cx="12" cy="12" r="9"/><path d="M5 12h14M12 5v14m-5-9-2 2 2 2m10-4 2 2-2 2m-7-7 2-2 2 2m-4 10 2 2 2-2"/>',switch:'<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M5 12h14m-9-3-3 3 3 3m4-6 3 3-3 3"/>',};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function image(type,x,y,size,root="./"){const d=registry[type];if(!d)throw Error("Unknown component: "+type);const asset=official[d[3]],color=colors[d[1]]||colors.kubernetes;const attrs='x="'+x+'" y="'+y+'" width="'+size+'" height="'+size+'" style="width:'+size+'px;height:'+size+'px;color:'+color+'"';if(asset)return '<image href="'+esc(root+asset)+'" x="'+x+'" y="'+y+'" width="'+size+'" height="'+size+'" preserveAspectRatio="xMidYMid meet"/>';
return glyphs[d[2]]?'<svg '+attrs+' viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+glyphs[d[2]]+'</svg>':window.StorageIcons(d[2],attrs)}
function label(x,y,t,cls="arch-label",anchor="start"){return '<text class="'+cls+'" x="'+x+'" y="'+y+'" text-anchor="'+anchor+'">'+esc(t)+'</text>'}
function isBoundary(o){return o.boundary??registry[o.type]?.[4]==="boundary"}
function component(o,root){const d=registry[o.type];if(!d)throw Error("Unknown component: "+o.type);const x=o.x,y=o.y,w=o.w||230,h=o.h||76,t=o.label||d[0],status=o.status||"normal",color=colors[d[1]]||colors.kubernetes,boundary=isBoundary(o),muted=o.active===false;
 const cls="arch-component "+(boundary?"arch-boundary":"arch-node")+" "+(muted?"arch-muted":"")+" "+(status==="failed"?"arch-failed":status==="active"?"arch-active":"");
 let q='<g class="'+cls+'" data-component="'+esc(o.id||o.type)+'" style="--component-color:'+color+'"><title>'+esc(t+(o.sub?" — "+o.sub:""))+'</title>';
 if(boundary){q+='<rect class="arch-boundary-box" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="5"/>'+image(o.type,x+11,y+9,24,root)+label(x+44,y+27,t,"arch-boundary-title");}
 else{const iconSize=Math.min(32,h-16);q+='<rect class="arch-node-box" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="5"/>'+image(o.type,x+12,y+(h-iconSize)/2,iconSize,root)+label(x+iconSize+22,y+(o.sub?h*.43:h*.59),t,"arch-label");if(o.sub)q+=label(x+iconSize+22,y+h*.74,o.sub,"arch-sub");if(status==="failed")q+=label(x+w-10,y+19,"×","arch-failure-mark","end");if(status==="active")q+='<circle class="arch-active-mark" cx="'+(x+w-11)+'" cy="'+(y+11)+'" r="4"/>';}
 return q+"</g>";
}
function flow(o){const kinds={management:"management",data:"data",response:"response",failure:"failure",recovery:"recovery",hash:"hash"};const kind=kinds[o.kind]||"data",active=o.active!==false,cls="arch-flow arch-flow-"+kind+(active?"":" arch-flow-idle");
 let q='<g class="'+cls+'"><path class="arch-wire" d="'+esc(o.path)+'" marker-end="url(#arch-arrow-'+(active?kind:"idle")+')"/>';
 if(active&&o.animated!==false)q+='<circle class="arch-packet" r="4.5"><animateMotion dur="'+(Number(o.duration)||1.7)+'s" repeatCount="indefinite" path="'+esc(o.path)+'"/></circle>';
 if(o.label&&o.lx!==undefined)q+=label(o.lx,o.ly,o.label,"arch-flow-label","middle");
 return q+"</g>";
}
function defs(){return '<defs>'+["management","data","response","failure","recovery","hash","idle"].map(k=>'<marker id="arch-arrow-'+k+'" class="arch-marker-'+k+'" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="12" markerHeight="12" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0 0L10 5 0 10Z"/></marker>').join("")+'</defs>'}
function legend(items,x=24,y=490){return '<g class="arch-legend">'+items.map((i,n)=>{let xx=x+n*230;return '<g class="arch-flow arch-flow-'+esc(i.kind)+'"><path class="arch-wire" d="M'+xx+' '+y+'h36"/>'+label(xx+45,y+5,i.label,"arch-sub")+'</g>'}).join("")+"</g>"}
function render(model,root="./"){const size=model.viewBox||[0,0,1200,510],nodes=model.nodes||[],flows=model.flows||[];return '<svg class="diagram architecture-scene" xmlns="http://www.w3.org/2000/svg" viewBox="'+size.join(" ")+'" role="img" aria-label="'+esc(model.title||"Architecture")+'">'+defs()+nodes.filter(isBoundary).map(n=>component(n,root)).join("")+flows.map(flow).join("")+nodes.filter(n=>!isBoundary(n)).map(n=>component(n,root)).join("")+(model.legend?legend(model.legend,model.legendX,model.legendY):"")+'</svg>'}
window.StorageArchitecture={registry,colors,render,component,flow,legend,image,escape:esc};
})();
