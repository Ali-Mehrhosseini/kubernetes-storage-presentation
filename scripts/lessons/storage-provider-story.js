(function providerStory(window){"use strict";
const A=window.StorageArchitecture;
const providers=[
 {name:"Amazon Web Services",driver:"ebs.csi.aws.com",driverLabel:"EBS CSI",backend:"Amazon EBS",sub:"Block volume",icon:"aws",color:"#c16b12"},
 {name:"Google Cloud",driver:"pd.csi.storage.gke.io",driverLabel:"Persistent Disk CSI",backend:"Compute Engine PD",sub:"Block volume",icon:"googlecloud",color:"#326ce5"},
 {name:"OpenStack",driver:"cinder.csi.openstack.org",driverLabel:"Cinder CSI",backend:"Cinder volume",sub:"Block volume",icon:"openstack",color:"#cc2844"},
 {name:"Ceph",driver:"rbd.csi.ceph.com",driverLabel:"Ceph RBD CSI",backend:"RBD image",sub:"Distributed block storage",icon:"ceph",color:"#c7443e"},
 {name:"Longhorn",driver:"driver.longhorn.io",driverLabel:"Longhorn CSI",backend:"Longhorn volume",sub:"Distributed block storage",icon:"longhorn",color:"#8053c6"}
];
const titles=["Kubernetes can use different storage systems","Different clouds, different storage drivers","OpenStack has its own block storage driver","Distributed storage: Ceph","Distributed storage: Longhorn","StorageClass selects the provisioner"];
const captions=["One volume needs an appropriate storage backend and its CSI driver.","Kubernetes uses a common storage interface; each driver implements it for its backend.","Cinder provides volumes in an OpenStack environment.","Ceph CSI can provision and map RBD images.","Longhorn CSI manages Longhorn volumes.","For our next example, the StorageClass selects Longhorn. Other backends require their own installed drivers and configuration."];
let serial=0;
function create(){
 const host=document.createElement("div");host.className="provider-story";const title=document.createElement("h2");title.className="provider-headline";const visual=document.createElement("div");visual.className="provider-visual";const caption=document.createElement("p");caption.className="provider-caption";
 const t=(x,y,s,size=22,color="#172538",weight=600,anchor="start",extra="")=>`<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${color}" text-anchor="${anchor}" ${extra}>${A.escape(s)}</text>`;
 const r=(x,y,w,h,fill,stroke,rx=10,sw=1.8)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
 const icon=(name,x,y,z)=>name==="aws"?A.image("aws.ebs",x,y,z,"../../"):name==="longhorn"?`<image href="../../icons/official/cncf/longhorn.svg" x="${x}" y="${y}" width="${z}" height="${z}"/>`:`<image href="../../icons/official/storage-providers/${name}.svg" x="${x}" y="${y}" width="${z}" height="${z}"/>`;
 const marker="providers-"+(++serial);
 // Three aligned card columns and two identical, reserved connector gutters.
 const columns=[{x:20,w:288},{x:382,w:424},{x:880,w:300}];
 const card=(c,y,fill,stroke,rows,renderIcon)=>r(c.x,y,c.w,66,fill,stroke,10,1.8)+A.labelBlock({x:c.x,y,w:c.w,h:66,padX:12,padY:5,gap:12,iconSize:34,icon:renderIcon,rows});
 const wire=(left,right,y,index)=>{const a=left.x+left.w+10,b=right.x-8,d="M"+a+" "+y+"H"+b;
 return '<path data-provider-link="'+index+'" d="'+d+'" fill="none" stroke="#64748b" stroke-width="2.8"'+A.connector.wireAttrs(d)+' marker-end="url(#'+marker+')"/>';};
 const rows=providers.map((p,i)=>{const y=104+i*80;return `<g data-provider-row="${i}" data-provider-driver="${p.driver}" opacity="0">
 ${card(columns[0],y,"#f7f8fa","#c4cfdd",[{text:p.name==="Amazon Web Services"?"AWS":p.name,size:23,min:20,color:"#20252c",weight:700,wrap:false}],(x,y,z)=>icon(p.icon,x,y,z))}
 ${wire(columns[0],columns[1],y+33,0)}
 ${card(columns[1],y,"#eaf1ff","#8aa9ed",[{text:p.driverLabel,size:22,min:19,color:"#1d3fae",weight:700,wrap:false},{text:p.driver,size:17,min:15,color:"#334155",weight:500,wrap:false}],(x,y,z)=>A.image("k8s.csi",x,y,z,"../../"))}
 ${wire(columns[1],columns[2],y+33,1)}
 ${card(columns[2],y,"#f0f8f3","#9cc6ad",[{text:p.backend,size:22,min:18,color:"#166534",weight:700,wrap:false},{text:p.sub,size:16,min:14,color:"#526378",weight:500,wrap:false}],(x,y,z)=>A.image("longhorn.disk",x,y,z,"../../"))}
 </g>`}).join("");
 visual.innerHTML=`<svg viewBox="0 0 1200 532" role="img" aria-label="Alternative Kubernetes CSI drivers and storage backends"><defs>${A.connector.arrowMarker(marker,"#64748b")}</defs>
 ${r(20,7,1160,52,"#f7f8fa","#c4cfdd",10,1.6)}
 ${A.image("multi.cluster",40,15,34,"../../")}${t(90,41,"Kubernetes",24,"#20252c",700)}
 ${t(600,41,"Container Storage Interface (CSI)",23,"#326ce5",700,"middle")}
 ${t(1160,41,"One backend per volume",19,"#526378",500,"end")}
 ${t(20,88,"Storage platform",18,"#58677a",650)}${t(382,88,"CSI driver",18,"#58677a",650)}${t(880,88,"Storage backend",18,"#58677a",650)}
 ${rows}
 <g data-storageclass-next="true" opacity="0">${r(356,503,824,25,"#e9f0ff","#b8c9ef",6,1)}${t(768,521,"StorageClass.provisioner = driver.longhorn.io",16,"#1d3fae",650,"middle")}</g>
 </svg>`;
 host.append(title,visual,caption);
 const svg=visual.querySelector("svg");host.refreshLayout=()=>{if(host.isConnected)A.layoutLabels(svg)};
 const groups=[...visual.querySelectorAll("[data-provider-row]")],next=visual.querySelector("[data-storageclass-next]");let current=-1,active=false,animations=[];
 const cancel=()=>{animations.forEach(a=>a.cancel());animations=[]};
 host.setPhase=(n,{motion=true}={})=>{n=Math.max(0,Math.min(5,n));if(n===current)return;const previous=current;cancel();current=n;host.dataset.providerPhase=String(n);host.dataset.selectedProvider=n===5?"longhorn":"";title.textContent=titles[n];caption.textContent=captions[n];
 groups.forEach((g,i)=>{const shown=i<=Math.min(n,4),selected=n===5&&i===4,opacity=!shown?0:n===5&&!selected?.30:1;g.setAttribute("opacity",String(opacity));g.dataset.shown=String(shown);g.dataset.selected=String(selected);g.setAttribute("aria-hidden",String(!shown));
 if(active&&motion&&previous>=0&&!matchMedia("(prefers-reduced-motion: reduce)").matches&&shown&&i>previous){animations.push(g.animate([{opacity:0,translate:"0 10px"},{opacity:1,translate:"0 0"}],{duration:420,easing:"ease-out"}))}
 if(selected){const cards=g.querySelectorAll("rect");for(const card of cards){card.setAttribute("stroke","#326ce5");card.setAttribute("stroke-width","3")}}else{const cards=g.querySelectorAll("rect");["#c4cfdd","#8aa9ed","#9cc6ad"].forEach((c,j)=>{cards[j]?.setAttribute("stroke",c);cards[j]?.setAttribute("stroke-width","1.8")})}
 });next.setAttribute("opacity",n===5?"1":"0");};
 host.setActive=on=>{if(active===on)return;active=on;if(!on)cancel();else {host.refreshLayout();document.fonts.ready.then(host.refreshLayout)}};host.setPhase(0,{motion:false});return host;
}
window.StorageProviderStory={create,phases:6,providers};
})(window);
