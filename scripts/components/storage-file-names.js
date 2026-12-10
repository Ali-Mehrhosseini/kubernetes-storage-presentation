/* One native Reveal fragment sequence: raw bytes -> names -> mapped blocks. */
(function(window){"use strict";
const files=[
 {name:"report.pdf",size:"2 MB",type:"PDF",color:"#2563EB",tint:"#DBEAFE",blocks:[0,1],icon:'<path d="M7 3h7l5 5v13H7zM14 3v6h5M10 13h6m-6 4h6"/>'},
 {name:"photo.jpg",size:"5 MB",type:"JPG",color:"#16A34A",tint:"#DCFCE7",blocks:[3,4,7],icon:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m3 17 6-5 4 4 4-5 4 4"/>'},
 {name:"database.db",size:"500 MB",type:"DB",color:"#7C3AED",tint:"#F3E8FF",blocks:[8,9,10,11],icon:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0"/>'}
];
const raw=["4F 2A","91 0C","A8 7B","FF D8","C1 3E","00 9F","E4 70","7A 28","53 51","2B 1C","A0 E2","6D 04"];
const icon=body=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+body+'</svg>';
const style=f=>'--file-color:'+f.color+';--file-tint:'+f.tint;
function create(host,id){
 let world=host.querySelector(".fn-story");
 if(!world){
  host.innerHTML='<div class="fn-story" data-fn-phase="0" aria-label="How a filesystem maps named files to logical blocks">'+
   '<article class="fn-documents fragment fade-up" data-fragment-index="2" data-fn-step="2" aria-label="Documents directory">'+
   '<div class="fn-folder-heading">'+icon('<path d="M3 7V4h7l3 3h8v13H3z"/>')+'<strong>Documents</strong></div>'+
   '<div class="fn-file-grid">'+files.map((f,i)=>'<div class="fn-file" data-fn-file="'+i+'" style="'+style(f)+'">'+icon(f.icon)+'<div><strong>'+f.name+'</strong><span>'+f.size+'</span></div></div>').join("")+'</div></article>'+
   '<article class="fn-bridge fragment fade-up" data-fragment-index="1" data-fn-step="1" aria-label="Filesystem metadata and inode map">'+
   '<div class="fn-bridge-heading"><strong>Filesystem Metadata &amp; Inode Map</strong><span>ext4 / XFS / APFS / NTFS</span></div>'+
   '<div class="fn-map-grid">'+files.map((f,i)=>'<div class="fn-map" data-fn-map="'+i+'" style="'+style(f)+'"><span class="fn-map-path">/Documents/'+f.name+'</span><strong class="fn-map-target">Not traced yet</strong></div>').join("")+'</div></article>'+
   '<article class="fn-device" aria-label="Raw block device">'+
   '<div class="fn-block-grid">'+raw.map((v,i)=>'<div class="fn-block" data-fn-block="'+i+'" data-fn-owner="-1"><span>Block '+String(i).padStart(2,"0")+'</span><strong>0x'+v+'…</strong></div>').join("")+'</div>'+
   '<div class="fn-device-caption"><strong>Raw block device</strong><span>Illustrative block allocation, not to scale</span></div>'+
   '<p>Hardware only sees numbered blocks — no names, no folders, no file types.</p></article>'+
   '<svg class="fn-routes" viewBox="0 0 1200 540" preserveAspectRatio="none" aria-hidden="true"><defs>'+files.map((f,i)=>'<mask id="'+id+'-fn-mask-'+i+'" maskUnits="userSpaceOnUse" x="0" y="0" width="1200" height="540"><path data-fn-mask="'+i+'" class="fn-mask" pathLength="1" fill="none" stroke="white" stroke-width="8"/></mask>').join("")+'</defs>'+
   files.map((f,i)=>'<g data-fn-route="'+i+'" style="'+style(f)+'"><path class="fn-dashed" data-fn-dashed="'+i+'" mask="url(#'+id+'-fn-mask-'+i+')"/><path class="fn-trace" data-fn-upper="'+i+'" pathLength="1"/><path class="fn-trace" data-fn-trunk="'+i+'" pathLength="1"/>'+f.blocks.map(n=>'<path class="fn-trace fn-branch" data-fn-branch="'+n+'" pathLength="1"/>').join("")+'</g>').join("")+'</svg>'+
   [3,4,5].map(i=>'<span class="fragment fn-marker" data-fragment-index="'+i+'" data-fn-step="'+i+'" aria-hidden="true"></span>').join("")+
   '</div>';
  world=host.querySelector(".fn-story");
 }
 const get=(s)=>world.querySelector(s),all=s=>[...world.querySelectorAll(s)];
 function layout(){
  const bounds=world.getBoundingClientRect();if(!bounds.width||!bounds.height)return;
  // CSS layout is percentage based; measure actual untransformed grid geometry.
  // offset rectangles ignore scale-up of active cards and native fade-up transforms.
  function box(node){let x=0,y=0,p=node;while(p&&p!==world){x+=p.offsetLeft;y+=p.offsetTop;p=p.offsetParent}return {x:(x+node.offsetWidth/2)*1200/world.clientWidth,top:y*540/world.clientHeight,bottom:(y+node.offsetHeight)*540/world.clientHeight}}
  const bridge=get(".fn-bridge"),device=get(".fn-device");
  const bottom=box(bridge).bottom,cellTop=box(get("[data-fn-block]")).top;
  const lane=bottom+(cellTop-bottom)*.55;
  files.forEach((f,i)=>{
   const card=box(get('[data-fn-file="'+i+'"]')),m=box(get('[data-fn-map="'+i+'"]')),a=box(bridge);
   const upper='M'+card.x+' '+(card.bottom+3)+'V'+(a.top-4);
   get('[data-fn-dashed="'+i+'"]').setAttribute("d",upper);get('[data-fn-mask="'+i+'"]').setAttribute("d",upper);get('[data-fn-upper="'+i+'"]').setAttribute("d",upper);
   const xs=f.blocks.map(n=>box(get('[data-fn-block="'+n+'"]')).x);
   const left=Math.min(m.x,...xs),right=Math.max(m.x,...xs);
   // Three disjoint buses occupy their own horizontal spans; no crossing of text or other groups.
   get('[data-fn-trunk="'+i+'"]').setAttribute("d",'M'+m.x+' '+(bottom+4)+'V'+lane+'M'+left+' '+lane+'H'+right);
   f.blocks.forEach((n,j)=>get('[data-fn-branch="'+n+'"]').setAttribute("d",'M'+xs[j]+' '+lane+'V'+(cellTop-3)));
  });
 }
 let previous=-1;
 function phase(){return all("[data-fn-step].visible").reduce((n,e)=>Math.max(n,Number(e.dataset.fnStep)),0)}
 function sync(){
  const p=phase();if(previous===p){layout();return}previous=p;
  world.dataset.fnPhase=String(p);
  files.forEach((f,i)=>{
   const mapped=p>=i+3,active=p===i+3,card=get('[data-fn-file="'+i+'"]'),map=get('[data-fn-map="'+i+'"]'),route=get('[data-fn-route="'+i+'"]');
   card.dataset.active=String(active);card.dataset.dim=String(p>=3&&p<5&&!active);map.dataset.mapped=String(mapped);map.dataset.active=String(active);route.dataset.mapped=String(mapped);route.dataset.active=String(active);
   map.querySelector(".fn-map-path").textContent=p>=2?"/Documents/"+f.name:"Directory entry "+(i+1);map.querySelector(".fn-map-target").textContent=mapped?"→ ["+f.blocks.join(", ")+"]":"Not traced yet";
  });
  all("[data-fn-block]").forEach((cell,n)=>{
   const owner=files.findIndex((f,i)=>p>=i+3&&f.blocks.includes(n));cell.dataset.fnOwner=String(owner);
   cell.style.setProperty("--file-color",owner<0?"#94A3B8":files[owner].color);
   cell.style.setProperty("--file-tint",owner<0?"#F1F5F9":files[owner].tint);
   cell.querySelector("strong").textContent=owner<0?"0x"+raw[n]+"…":files[owner].type;
  });
  layout();
 }
 sync();
 return {phase,setProgress:sync,setActive(on){if(on)sync()},refresh:layout};
}
window.StorageFileNames={create,count:6,files};
})(window);
