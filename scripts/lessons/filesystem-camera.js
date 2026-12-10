/* Slide 7: persistent, scoped camera stage. All addresses are illustrative. */
(function(){
"use strict";
const W=1180,H=480,colors=["#0071e3","#19863b","#af52de"];
const files=[
 {name:"report.pdf",size:"2 MB",inode:104,blocks:[0,1],type:"PDF",kind:"Contiguous",insight:"Here the file occupies adjacent blocks. A filename does not reveal the underlying allocation."},
 {name:"photo.jpg",size:"5 MB",inode:209,blocks:[3,4,8,9],type:"JPG",kind:"Fragmented",insight:"The filesystem assembles scattered blocks into one seamless photo."},
 {name:"database.db",size:"500 MB",inode:512,blocks:[11,12,13,14,15],type:"DB",kind:"Block range",insight:"Extent-based filesystems can describe consecutive blocks compactly using a starting block and length."}
];
const titles=["WIDE SHOT","CLOSE-UP 1/5 · RAW BLOCKS","CLOSE-UP 2/5 · FILESYSTEM","CLOSE-UP 3/5 · REPORT.PDF","CLOSE-UP 4/5 · PHOTO.JPG","CLOSE-UP 5/5 · DATABASE.DB","FULL SYSTEM"];
const cues=["Start with the three layers. The disk has numbered addresses, not names.","A block device exposes logical addresses and raw bytes. It does not interpret file formats.","A directory entry maps a name to an inode in this ext4-style example. The inode contains metadata and allocation information.","Open report.pdf. Follow inode 104 to adjacent blocks 00 and 01.","Open photo.jpg. Inode 209 joins scattered blocks 03, 04, 08 and 09.","Open database.db. In this example inode 512 points to an extent starting at 11 with length 5.","Pull back: names, metadata and block addresses form one mental model."];
const bytes=["25 50 44","46 2D 31","A8 7B 0C","FF D8 FF","E0 00 10","00 9F 80","E4 70 11","7A 28 20","53 51 9A","2B 1C 12","A0 E2 34","53 51 4C","69 74 65","20 66 6F","72 6D 61","74 20 33"];
const num=n=>String(n).padStart(2,"0");
const css=String.raw`
.fs-cinematic{position:relative;width:100%;height:100%;min-height:0;overflow:hidden;color:#1d1d1f;background:radial-gradient(ellipse at 50% 0%,#fff,#f5f5f7);border-radius:18px;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;isolation:isolate;line-height:1.2}
.fs-cinematic *{box-sizing:border-box}
.fs-cinematic .camera-viewport{position:absolute;inset:0;overflow:hidden}
.fs-cinematic .camera-world{position:absolute;width:1180px;height:480px;left:0;top:0;transform-origin:0 0;transform:translate3d(var(--cam-x,0px),var(--cam-y,0px),0) scale(var(--cam-scale,1));transition:transform 850ms cubic-bezier(.22,1,.36,1);will-change:transform}
.fs-cinematic .camera-world.no-motion{transition:none}
.fs-cinematic .fs-tier{position:absolute;left:22px;width:1136px;border:1px solid #d5d8df;border-radius:20px;transition:opacity .5s,filter .5s;pointer-events:auto}
.fs-cinematic .fs-human{top:48px;height:112px;background:linear-gradient(180deg,#fff,#edf0f5);box-shadow:0 8px 24px #172b4d09}
.fs-cinematic .fs-engine{top:201px;height:100px;background:linear-gradient(160deg,#36363b,#1d1d1f);border-color:#46464c;color:white;box-shadow:0 9px 22px #20202021}
.fs-cinematic .fs-disk{top:342px;height:103px;background:linear-gradient(180deg,#eef0f4,#e2e5eb);box-shadow:0 8px 24px #172b4d09}
.fs-cinematic .tier-title{position:absolute;left:18px;top:10px;font-size:17px;font-weight:700;letter-spacing:-.02em}
.fs-cinematic .tier-title small{font-size:13px;font-weight:500;opacity:.72;margin-left:12px}
.fs-cinematic .fs-world-item{position:absolute;z-index:2;transition:opacity .5s,filter .5s,background .5s,border-color .5s;display:flex;align-items:center;justify-content:center;cursor:pointer;margin:0;font:inherit;line-height:1.2;text-transform:none;min-width:0}
.fs-cinematic button:focus-visible{outline:3px solid #0071e3;outline-offset:3px}
.fs-cinematic .fs-file{height:66px;top:86px;width:348px;gap:15px;text-align:left;border:1px solid color-mix(in srgb,var(--accent) 40%,#fff);border-radius:14px;background:linear-gradient(160deg,#fff,color-mix(in srgb,var(--accent) 13%,#fff));box-shadow:0 4px 12px #172b4d0b;color:#1d1d1f}
.fs-cinematic .fs-file svg{width:34px;height:34px;flex:none;color:var(--accent)}
.fs-cinematic .fs-file b{display:block;font-size:23px;letter-spacing:-.04em}
.fs-cinematic .fs-file small{font-size:15px;color:#6e6e73;display:block;margin-top:3px}
.fs-cinematic .fs-inode{top:235px;height:54px;width:348px;flex-direction:column;border:1px solid #66666d;border-radius:12px;background:#414147;color:#fff;font-family:SFMono-Regular,Consolas,monospace;font-size:19px;font-weight:700;gap:3px}
.fs-cinematic .fs-inode small{font-size:12px;color:#e0e0e5;font-weight:400}
.fs-cinematic .fs-block{top:374px;width:65px;height:56px;flex-direction:column;border:1px solid #b9bec8;border-radius:9px;color:#52535a;background:#f8f9fa;font-family:SFMono-Regular,Consolas,monospace;gap:5px;font-size:14px;font-weight:700}
.fs-cinematic .fs-block small{font-size:10px;font-weight:500;white-space:nowrap}
.fs-cinematic .fs-block.mapped{background:color-mix(in srgb,var(--accent) 15%,#fff);border-color:var(--accent);color:var(--accent)}
.fs-cinematic .fs-block.mapped small{font-weight:800;font-size:12px}
.fs-cinematic .fs-fibers{position:absolute;inset:0;z-index:1;width:1180px;height:480px;pointer-events:none;overflow:visible}
.fs-cinematic .fs-wire{fill:none;stroke:#9ca3af;stroke-width:1.7;stroke-dasharray:4 6;opacity:.36;transition:opacity .45s}
.fs-cinematic .fs-wire.active{stroke:var(--accent);stroke-width:3;stroke-dasharray:none;opacity:1}
.fs-cinematic .fs-pulse{fill:none;stroke:var(--accent);stroke-width:5;stroke-linecap:round;stroke-dasharray:5 90;opacity:0}
.fs-cinematic .fs-pulse.active{opacity:.9;animation:fs-flow 2.2s linear infinite}
@keyframes fs-flow{to{stroke-dashoffset:-190}}
.fs-cinematic .fs-dim{opacity:.25;filter:blur(1.5px)}
.fs-cinematic .fs-selected{border-color:var(--accent);box-shadow:0 0 0 2px color-mix(in srgb,var(--accent) 30%,transparent),0 5px 18px #172b4d14}
.fs-cinematic .inspector-hud{position:absolute;z-index:4;right:1%;top:10%;bottom:8%;width:41%;padding:22px 24px;background:rgba(255,255,255,.88);backdrop-filter:blur(20px);border:1px solid #d6d8dd;border-radius:21px;box-shadow:0 12px 35px #172b4d15;opacity:0;transform:translateX(24px);transition:opacity .35s,transform .55s cubic-bezier(.22,1,.36,1);pointer-events:none;overflow:auto;display:flex;flex-direction:column;justify-content:center;gap:12px;text-align:left}
.fs-cinematic.close-up .inspector-hud{opacity:1;transform:translateX(0);pointer-events:auto}
.fs-cinematic .hud-kicker{font-size:13px;letter-spacing:.11em;font-weight:750;color:var(--accent,#0071e3);text-transform:uppercase}
.fs-cinematic .hud-title{font-size:29px;font-weight:760;letter-spacing:-.045em;line-height:1.08;overflow-wrap:anywhere}
.fs-cinematic .hud-line{display:flex;justify-content:space-between;align-items:baseline;gap:12px;border-bottom:1px solid #e3e5e9;padding:9px 0;font-size:16px}
.fs-cinematic .hud-line span{color:#6e6e73;flex:none}
.fs-cinematic .hud-line b{font:650 15px SFMono-Regular,Consolas,monospace;overflow-wrap:anywhere;text-align:right}
.fs-cinematic .hud-insight{font-size:18px;line-height:1.36;letter-spacing:-.015em;border-left:3px solid var(--accent,#0071e3);padding-left:12px}
.fs-cinematic .hud-schema{font:600 16px/1.5 SFMono-Regular,Consolas,monospace;background:#eff1f4;border-radius:10px;padding:12px}
.fs-cinematic .shot{position:absolute;z-index:5;right:16px;top:10px;color:#52525b;border:1px solid #d6d8dd;border-radius:30px;background:#ffffffdf;padding:7px 12px;font-size:12px;font-weight:750;letter-spacing:.07em;pointer-events:none}
.fs-cinematic .fs-caption{position:absolute;bottom:8px;left:50%;transform:translateX(-50%);white-space:nowrap;color:#6e6e73;font-size:13px;font-weight:550;pointer-events:none}
.fs-cinematic .fs-rail{position:absolute;bottom:7px;right:14px;z-index:6;display:flex;gap:7px;align-items:center}
.fs-cinematic .fs-rail button{width:12px;height:12px;padding:0;border-radius:50%;border:1px solid #9ca3af;background:#fff;margin:0}
.fs-cinematic .fs-rail button[aria-current="step"]{background:#0071e3;border-color:#0071e3}
@media(prefers-reduced-motion:reduce){.fs-cinematic *{transition:none!important;animation:none!important}}
`;
const icons=[
 '<path d="M6 3h8l5 5v13H6zM14 3v6h5M9 13h7M9 17h7"/>',
 '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="m3 17 5-5 4 4 4-6 5 7"/>',
 '<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v12c0 4 16 4 16 0V6M4 12c0 4 16 4 16 0"/>'
];
const esc=v=>String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function markup(){return '<div class="fs-cinematic" role="group" aria-label="Interactive filesystem camera"><div class="camera-viewport"><div class="camera-world no-motion"><div class="fs-tier fs-human" data-tier="human"><div class="tier-title">▱ Documents <small>Human view</small></div></div><div class="fs-tier fs-engine" data-tier="engine"><div class="tier-title">Filesystem metadata &amp; inode engine <small>ext4 / XFS / APFS / NTFS</small></div></div><div class="fs-tier fs-disk" data-tier="disk"><div class="tier-title">Raw block device <small>Logical addresses · schematic, not to scale</small></div></div><svg class="fs-fibers" viewBox="0 0 1180 480" aria-hidden="true"></svg>'+files.map((f,i)=>'<button type="button" class="fs-world-item fs-file" data-shot="'+(i+3)+'" data-file="'+i+'" style="left:'+(40+i*376)+'px;--accent:'+colors[i]+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[i]+'</svg><span><b>'+f.name+'</b><small>'+f.size+'</small></span></button><button type="button" class="fs-world-item fs-inode" data-shot="2" data-inode="'+i+'" style="left:'+(40+i*376)+'px;--accent:'+colors[i]+'">Inode #'+f.inode+'<small>Metadata + allocation</small></button>').join("")+bytes.map((b,n)=>{let i=files.findIndex(f=>f.blocks.includes(n));return '<button type="button" class="fs-world-item fs-block" data-shot="1" data-block="'+n+'" style="left:'+(35+n*70)+'px;--accent:'+(colors[i]||"#6e6e73")+'"><span>'+num(n)+'</span><small>'+b+'</small></button>'}).join("")+'</div><div class="inspector-hud" aria-live="polite" aria-hidden="true" inert></div><div class="shot" aria-live="polite"></div><div class="fs-caption"></div><div class="fs-rail" role="group" aria-label="Camera states">'+titles.map((t,i)=>'<button type="button" data-shot="'+i+'" aria-label="'+esc(t)+'" title="'+esc(t)+'"></button>').join("")+'</div></div></div>'}
function hud(s){
 const row=(k,v)=>'<div class="hud-line"><span>'+esc(k)+'</span><b>'+esc(v)+'</b></div>';
 const make=(tag,title,body,insight)=>'<div class="hud-kicker">'+esc(tag)+'</div><div class="hud-title">'+esc(title)+'</div><div>'+body+'</div><div class="hud-insight">'+esc(insight)+'</div>';
 if(s===1)return make("NO NAMES","Hardware view: raw blocks",row("LBA 0x00","25 50 44 46")+row("LBA 0x03","FF D8 FF E0")+row("LBA 0x0B","53 51 4C 69"),"A disk exposes numbered logical sectors of raw bytes. It does not know what a folder or PDF is.");
 if(s===2)return make("ext4-style example","The bridge: filesystem",'<div class="hud-schema">Directory name → inode #<br>Inode → size, permissions,<br>allocation pointers / extents</div>',"The filesystem resolves names to metadata and logical block addresses. Other filesystems may use different structures.");
 if(s>=3&&s<=5){let f=files[s-3];return make(f.kind,f.name,row("Path","/Documents/"+f.name)+row("Size",f.size)+row("Inode","#"+f.inode)+row("Mapping",s===5?"Extent 11 → 15":"["+f.blocks.map(num).join(", ")+"]"),f.insight)}
 return "";
}
const instances=new WeakMap();
function mount(container,state,onChange){
 let x=instances.get(container);
 if(!x||!x.root.isConnected){
  x?.observer?.disconnect();
  if(!document.getElementById("fs-camera-css")){let st=document.createElement("style");st.id="fs-camera-css";st.textContent=css;document.head.append(st)}
  container.innerHTML=markup();
  const root=container.querySelector(".fs-cinematic"),world=root.querySelector(".camera-world"),svg=root.querySelector(".fs-fibers"),hudEl=root.querySelector(".inspector-hud");
  x={root,world,svg,hudEl,shot:-1,change:onChange};instances.set(container,x);
  const el=(kind,i)=>world.querySelector("[data-"+kind+'="'+i+'"]');
  const box=e=>({x:e.offsetLeft,y:e.offsetTop,w:e.offsetWidth,h:e.offsetHeight});
  const center=(e,bottom)=>{let b=box(e);return [b.x+b.w/2,b.y+(bottom?b.h:0)]};
  function path(a,b,i){let m=(a[1]+b[1])/2,d="M"+a[0]+" "+a[1]+" C"+a[0]+" "+m+" "+b[0]+" "+m+" "+b[0]+" "+b[1];return ['wire','pulse'].map(k=>'<path class="fs-'+k+'" data-route="'+i+'" style="--accent:'+colors[i]+'" d="'+d+'"/>').join("")}
  function routes(){svg.innerHTML=files.map((f,i)=>path(center(el("file",i),true),center(el("inode",i),false),i)+f.blocks.map(n=>path(center(el("inode",i),true),center(el("block",n),false),i)).join("")).join("");markRoutes()}
  function markRoutes(){svg.querySelectorAll("[data-route]").forEach(p=>p.classList.toggle("active",x.shot===6||x.shot===Number(p.dataset.route)+3))}
  function frame(){let s=x.shot,aw=root.clientWidth,ah=root.clientHeight;if(!aw||!ah)return;
   let close=s>=1&&s<=5,fit=Math.min(aw/W,ah/H),scale=fit,tx=(aw-W*fit)/2,ty=(ah-H*fit)/2;
   if(close){let targets=s===1?[el("block",0),el("block",5)]:s===2?[el("inode",1)]:[el("file",s-3),el("inode",s-3),...files[s-3].blocks.map(n=>el("block",n))];
    let bb=targets.map(box),minX=Math.min(...bb.map(b=>b.x))-14,maxX=Math.max(...bb.map(b=>b.x+b.w))+14,minY=Math.min(...bb.map(b=>b.y))-14,maxY=Math.max(...bb.map(b=>b.y+b.h))+14;
    let left=aw*.56,top=ah*.10,bottom=ah*.91,desired=[0,1.55,1.6,1.5,1.5,1.5][s];
    scale=Math.min(fit*desired,(left-22)/(maxX-minX),(bottom-top)/(maxY-minY));
    tx=left/2-(minX+maxX)/2*scale;ty=(top+bottom)/2-(minY+maxY)/2*scale;
   }
   world.style.setProperty("--cam-x",tx+"px");world.style.setProperty("--cam-y",ty+"px");world.style.setProperty("--cam-scale",scale);
  }
  x.update=function(s){s=Math.max(0,Math.min(6,Number(s)||0));if(s===x.shot){frame();return}let first=x.shot<0;x.shot=s;let close=s>=1&&s<=5,j=s-3;
   root.classList.toggle("close-up",close);
   root.querySelector(".shot").textContent=titles[s];root.querySelector(".fs-caption").textContent=s===0?"Press Next to inspect how a filename maps down to raw storage.":s===6?"Names → metadata → logical blocks · illustrative allocation":"";
   hudEl.innerHTML=hud(s);hudEl.style.setProperty("--accent",colors[j]||"#0071e3");hudEl.setAttribute("aria-hidden",String(!close));hudEl.inert=!close;
   world.querySelectorAll("[data-tier]").forEach(e=>e.classList.toggle("fs-dim",s===1&&e.dataset.tier!=="disk"||s===2&&e.dataset.tier!=="engine"));
   world.querySelectorAll("[data-file],[data-inode],[data-block]").forEach(e=>{let i=e.hasAttribute("data-file")?Number(e.dataset.file):e.hasAttribute("data-inode")?Number(e.dataset.inode):files.findIndex(f=>f.blocks.includes(Number(e.dataset.block)));
    let active=s===6||s>=3&&s<=5&&i===j,isBlock=e.hasAttribute("data-block"),isInode=e.hasAttribute("data-inode");
    e.classList.toggle("fs-dim",s===1&&!isBlock||s===2&&!isInode||s>=3&&s<=5&&i!==j);e.classList.toggle("fs-selected",active&&i>=0&&!isBlock);
    if(isBlock){let n=Number(e.dataset.block);e.classList.toggle("mapped",active&&i>=0);e.querySelector("small").textContent=active&&i>=0?files[i].type:bytes[n]}
   });root.querySelectorAll(".fs-rail button").forEach(e=>{if(Number(e.dataset.shot)===s)e.setAttribute("aria-current","step");else e.removeAttribute("aria-current")});markRoutes();frame();if(first)requestAnimationFrame(()=>world.classList.remove("no-motion"));
  };
  root.addEventListener("click",e=>{let target=e.target.closest("[data-shot]");if(target){if(e.altKey)return;e.stopPropagation();x.change(Number(target.dataset.shot));return}if(e.target.closest(".inspector-hud"))return;let tier=e.target.closest("[data-tier]");if(tier?.dataset.tier==="engine")x.change(2);else if(tier?.dataset.tier==="disk")x.change(1);else x.change(6)});
  if(typeof ResizeObserver!=="undefined"){x.observer=new ResizeObserver(()=>{if(!root.isConnected){x.observer.disconnect();return}routes();frame()});x.observer.observe(root)}
  routes();
 }
 x.change=onChange;x.update(state);
}
function unmount(container){const x=instances.get(container);x?.observer?.disconnect();instances.delete(container)}
window.StorageFilesystemCamera={mount,unmount,cues,titles};
})();
