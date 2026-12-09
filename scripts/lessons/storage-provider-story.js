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
 const rows=providers.map((p,i)=>{const y=104+i*80;return `<g data-provider-row="${i}" data-provider-driver="${p.driver}" opacity="0">
 ${r(20,y,292,66,"#f7f8fa","#c4cfdd",10,1.8)}
 ${icon(p.icon,37,y+12,42)}${t(95,y+41,p.name,22,"#20252c",700)}
 <path d="M312 ${y+33}H354" fill="none" stroke="#94a3b8" stroke-width="2.4" marker-end="url(#${marker})"/>
 ${r(356,y,438,66,"#eaf1ff","#8aa9ed",10,1.8)}
 ${A.image("k8s.csi",371,y+15,35,"../../")}${t(419,y+26,p.driverLabel,22,"#1d3fae",700)}
 ${t(419,y+48,p.driver,17,"#334155",500,"start",'font-family="ui-monospace, SFMono-Regular, Consolas, monospace"')}
 <path data-provider-link="${i}" d="M794 ${y+33}H836" fill="none" stroke="#94a3b8" stroke-width="2.4" marker-end="url(#${marker})"/>
 ${r(838,y,342,66,"#f0f8f3","#9cc6ad",10,1.8)}
 ${A.image("k8s.pv",854,y+15,35,"../../")}${t(901,y+27,p.backend,23,"#166534",700)}${t(901,y+49,p.sub,16,"#526378",500)}
 </g>`}).join("");
 visual.innerHTML=`<svg viewBox="0 0 1200 532" role="img" aria-label="Alternative Kubernetes CSI drivers and storage backends"><defs>${A.connector.arrowMarker(marker,"#94a3b8")}</defs>
 ${r(20,7,1160,52,"#f7f8fa","#c4cfdd",10,1.6)}
 ${A.image("multi.cluster",40,15,34,"../../")}${t(90,41,"Kubernetes",24,"#20252c",700)}
 ${t(600,41,"Container Storage Interface (CSI)",23,"#326ce5",700,"middle")}
 ${t(1160,41,"One backend per volume",19,"#526378",500,"end")}
 ${t(20,88,"Storage platform",18,"#58677a",650)}${t(356,88,"CSI driver",18,"#58677a",650)}${t(838,88,"Storage backend",18,"#58677a",650)}
 ${rows}
 <g data-storageclass-next="true" opacity="0">${r(356,503,824,25,"#e9f0ff","#b8c9ef",6,1)}${t(768,521,"StorageClass.provisioner = driver.longhorn.io",16,"#1d3fae",650,"middle")}</g>
 </svg>`;
 host.append(title,visual,caption);
 const groups=[...visual.querySelectorAll("[data-provider-row]")],next=visual.querySelector("[data-storageclass-next]");let current=-1,active=false,animations=[];
 const cancel=()=>{animations.forEach(a=>a.cancel());animations=[]};
 host.setPhase=(n,{motion=true}={})=>{n=Math.max(0,Math.min(5,n));if(n===current)return;const previous=current;cancel();current=n;host.dataset.providerPhase=String(n);host.dataset.selectedProvider=n===5?"longhorn":"";title.textContent=titles[n];caption.textContent=captions[n];
 groups.forEach((g,i)=>{const shown=i<=Math.min(n,4),selected=n===5&&i===4,opacity=!shown?0:n===5&&!selected?.30:1;g.setAttribute("opacity",String(opacity));g.dataset.shown=String(shown);g.dataset.selected=String(selected);g.setAttribute("aria-hidden",String(!shown));
 if(active&&motion&&previous>=0&&!matchMedia("(prefers-reduced-motion: reduce)").matches&&shown&&i>previous){animations.push(g.animate([{opacity:0,translate:"0 10px"},{opacity:1,translate:"0 0"}],{duration:420,easing:"ease-out"}))}
 if(selected){const cards=g.querySelectorAll("rect");for(const card of cards){card.setAttribute("stroke","#326ce5");card.setAttribute("stroke-width","3")}}else{const cards=g.querySelectorAll("rect");["#c4cfdd","#8aa9ed","#9cc6ad"].forEach((c,j)=>{cards[j]?.setAttribute("stroke",c);cards[j]?.setAttribute("stroke-width","1.8")})}
 });next.setAttribute("opacity",n===5?"1":"0");};
 host.setActive=on=>{active=on;if(!on)cancel()};host.setPhase(0,{motion:false});return host;
}
window.StorageProviderStory={create,phases:6,providers};
})(window);
