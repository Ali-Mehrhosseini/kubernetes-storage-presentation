(function foundations(window){
"use strict";
const old=window.StorageLessons["storage-types"],A=window.StorageArchitecture,blue="#326ce5",gold="#b7791f",green="#16804a",purple="#8053c6",red="#dc2626",gray="#94a3b8",ink="var(--ink)",muted="var(--muted)",surface="var(--surface)";
const scenes=[
["overview","Three storage interfaces",["Our online shop needs to save customer addresses, share staff documents and deliver product photographs. Three storage interfaces can meet these different needs. We will learn what storage means, then block, file and object storage, and finally choose the right interface for each workload. The distinction is how software accesses data, not what physical device lies underneath."]],
["basics","Before storage: bytes, blocks and files",["A byte is a unit of data. A word such as Turin is encoded as bytes; the storage device does not interpret it as a city. A block is a fixed-size addressable region of a block device (real blocks are much larger than this illustration). A filesystem is software and on-disk metadata that organizes bytes into named files and directories. Local and remote storage can use the same hardware underneath."]],
["block-intro","Block storage",["Block storage provides a physical or virtual block device with numbered logical addresses. The client can manage a filesystem on it. Applications such as databases often use this interface through a filesystem. Start with a new SSD, then learn block reads, writes and remote volumes. Workload fit: SSD-backed block devices often provide low latency and fast small random I/O for transactional databases and VM disks. Local devices avoid network transit; remote block storage may add latency. Client filesystem management and coordinated multi-host access are trade-offs; capacity and performance depend on provisioning. Examples: SSD, Amazon EBS and Ceph RBD."]],
["ssd","A disk exposes numbered logical blocks",["A new 1 TB SSD exposes logical storage addresses, not folders, photographs or documents. The operating system can read block 5, write block 12 or update block 17. The storage device does not interpret the meaning of the bytes. A real device exposes far more blocks."]],
["rw","Read and write individual blocks",["The operating system addresses individual logical blocks. Write Dog to block 1 and Cat to block 3. Each request carries the address and the bytes to write. The device changes only the addressed block in this example and returns a completion acknowledgement. A read sends an address, then receives the bytes already stored there. A read does not modify any block. Words represent encoded bytes within much larger real blocks; a dash denotes an initially zeroed example block."]],
["format-mount","Connect, format and mount a new disk",["Connect a new hard disk to a Linux computer. The operating system detects a block device such as /dev/sdb. Raw block I/O is possible, but the new disk cannot store named files until a filesystem is created and mounted. Choose ext4, XFS or Btrfs. Formatting initializes filesystem metadata and can destroy existing data; format only the new empty disk in this example. Mount the filesystem at /data. Now save /data/profile.txt containing City: Turin and read it again. Mounting does not copy data. Existing filesystems should be mounted without formatting."]],
["files","Files give data meaningful names",["The block device exposes numbered logical addresses and bytes, not filenames. The filesystem resolves /Documents/report.pdf, photo.jpg and database.db through directory and allocation metadata; ext4 uses inodes, while other filesystems may use different structures. In this schematic 16-block example report.pdf maps to 0,1; photo.jpg to 3,4,8,9 (non-contiguous); database.db to 11,12,13,14,15, illustrated as an extent with start 11 and length 5. File sizes are illustrative and are not represented by these literal block counts. Real allocation is much larger. The next slide uses a separate interactive allocation example."]],
["allocation","A filesystem maps files to blocks",["A filesystem finds suitable free blocks, stores file contents and maintains metadata. report.pdf maps to 1, 2, 9; photo.jpg to 4, 5, 6; database.db to 11, 12, 14, 15. Blocks need not be adjacent. Select a file to see its illustrative allocation."]],
["stack","From files to blocks: two kinds of I/O",["One computer saves profile.txt, invoice.pdf and photo.jpg. File I/O operates on a named file (opened file handle, offset and bytes). ext4 maps file offsets to logical blocks. Block I/O operates on numbered logical addresses and bytes. Illustrative allocations: profile 1,2; invoice 4,5; photo 7,8,9. The SSD sees block addresses, not filenames. Real writes also involve caching, metadata and potentially other blocks."]],
["remote","A remote volume can look like a local disk",["Local SSD and remote block storage expose a block-device interface. AWS EBS, Longhorn and Ceph RBD can provide virtual disks. A new empty EBS volume exposes a block device; a filesystem can be created and mounted on it. Block storage describes an interface, not the physical location of the disk."]],
["block-apps","Block storage: applications",old.teaching[2].summary],
["file-basics","What is file storage?",["Imagine saving your university report on a laptop as Report.pdf inside Documents/Work. Open Documents, then Work, then Report.pdf to retrieve the same file. The absolute path /Documents/Work/Report.pdf starts at the root /. File-level access organizes named files in directories. Paths identify file locations; metadata includes size, ownership, permissions and timestamps (exact attributes vary by filesystem; the filename is a directory entry). The same file-and-directory abstraction can be provided locally by ext4, XFS, ZFS, NTFS, APFS or exFAT, over a network by NFS or SMB, or by distributed filesystems such as CephFS, Lustre, GlusterFS and IBM Storage Scale. WebDAV over HTTPS and SFTP/SSHFS provide remote file access; cloud sync services such as Google Drive, Dropbox and OneDrive present file trees via service APIs and synchronization, not necessarily native filesystem semantics. AFP is a legacy protocol. Managed file services include Amazon EFS, Azure Files and Google Cloud Filestore. File access is intuitive and useful for shared documents, home directories, media collaboration and legacy applications. Permissions and locking can coordinate shared access, but conflicting edits still require application/protocol coordination. Metadata operations and network latency may add overhead, especially with very many small files; scalability depends on implementation, not a universal capacity limit. Local file access is layered on block storage in our earlier example. Next: use NFS to share one invoice between computers."]],
["file-intro","Network file storage: the NFS example",["File storage exposes named files and directories rather than raw block addresses. In our NFS example the storage server manages the backing filesystem. Multiple clients can mount the same shared directory with appropriate permissions. Next, discover why sharing a disk is different from sharing files. Workload fit: shared documents and application directories benefit from familiar file APIs, centralized access permissions and multiple clients. Network round trips, metadata operations, caching and concurrent-write coordination can add overhead. Examples: NFS, Amazon EFS and CephFS."]],
["local","Two computers have independent filesystems",["Computer 1 creates report.pdf on its own SSD. Computer 2 cannot immediately access it, because each has its own disk and filesystem. Both employees need to share documents."]],
["conflict","Sharing an ordinary ext4 disk can corrupt data",["Two hosts independently mounting the same ordinary ext4 filesystem read-write can have stale metadata and caches. Both see block 3 as free. Computer 1 allocates it for invoice.pdf; Computer 2 may still believe it is free and allocate it for photo.jpg. The second write can overwrite data and corrupt metadata. This is a simplified possible conflict, not a guaranteed event. Cluster filesystems such as GFS2 use distributed coordination."]],
["server","File storage: how it works",["NFS means Network File System. Clients mount a remote directory using NFS client software; the NFS server handles file requests. In this example ext4 runs on the storage server and manages /shared. Its allocation metadata coordinates the backing disk. The server assigns invoice.pdf to block 3 and photo.jpg to block 5 in this illustrative example; real files may occupy multiple blocks. Clients can still have local ext4 filesystems for their operating systems, but do not independently mount the shared backing block device."]],
["shared","Two clients read and write the same file",["Two employees access /shared/orders.txt. One updates the delivery city from Milan to Turin; the other reads Turin after the write completes and the cache is appropriately validated. Both access one server-managed file, not independent copies. Concurrent edits still require synchronization."]],
["ownership","Block versus NFS: where the filesystem lives",["Block storage exposes a virtual disk; the client filesystem manages block allocation. NFS exposes shared files and directories; the server filesystem manages backing allocation. The client does not format the NFS share. Both may use SSDs underneath. AWS EBS is a block example and AWS EFS a file example."]],
["k8s","Three Kubernetes workers share one directory",["Three Pods (billing, accounting and support) run on separate workers. Billing creates /shared/invoice.pdf; accounting and support read the same file after the write completes. The NFS server manages one shared directory, not three independent copies. A compatible ReadWriteMany (RWX) volume can be mounted read-write by multiple nodes. Concurrent writes to the same file still require coordination; this scene omits PV/PVC details until the dedicated lesson."]],
["file-apps","File storage: applications",old.teaching[4].summary],
["shop-start","Our online shop starts with 100 products",["Now the shop has a third need: product photographs for its customers. We already know NFS, so start with 100 photos in /products/images/ on the shared server. It works well. What changes if the shop must serve millions of independent images?"]],
["growth","The online shop grows to 100 million images",["At 2 MB per image: 100 images are 200 MB, one million are 2 TB, and 100 million are 200 TB (decimal). File storage can scale very far; this is not a capacity limit of NFS. But these images are normally uploaded and retrieved independently; we do not need a mounted directory or in-place editing. This motivates a different interface: object storage."]],
["object-intro","Object storage",["Imagine our online shop needs to save product photos. Object storage stores independently named objects inside buckets. An API defines the operations a storage service understands. In this S3-style example, PUT /products/shirt.jpg uploads the image bytes to shop-storage; GET /products/shirt.jpg retrieves the stored bytes. The application accesses data by key, without mounting a traditional filesystem or choosing disk addresses. The service manages storage placement. An object also has metadata. These abbreviated requests omit the bucket host and authentication headers; real requests use the appropriate endpoint and authorization. Next we study why this interface is useful. Workload fit: large collections of images, videos, backups and data lakes benefit from independently named objects, metadata, service-managed placement and scalable capacity. Conventional S3 PUT replaces the object rather than writing a small in-place range; native object access is not POSIX and HTTP requests add overhead. Specialized interfaces and performance tiers may differ. Examples: Amazon S3, MinIO and Ceph RGW."]],
["object","An object contains data, a key and metadata",["The key identifies an object within a bucket. Data contains the actual photograph bytes. Metadata can include system-maintained and user-defined information: Content-Type image/jpeg, size 2 MB and category clothing in the example."]],
["bucket","A bucket is a logical container",["The bucket shop-storage contains products/shirt.jpg (2 MB), products/shoes.jpg (3 MB), videos/demo.mp4 (800 MB), backups/db.zip (5 GB). A conventional S3 general-purpose bucket uses full keys; a slash is part of the key, not necessarily a real directory. Objects may be placed on many storage devices."]],
["interface","A path versus an object key",["With NFS an application opens /shared/products/shirt.jpg. With a native object API it can request GET /products/shirt.jpg (simplified HTTP example). The application does not need to mount a disk or a shared filesystem."]],
["api","Object storage: how it works",["Choose shirt.jpg, shoe.jpg or watch.jpg. Initially shirt and shoe exist; watch does not. PUT stores an object, GET retrieves bytes or returns not found, DELETE removes the object from the current view. This example assumes no versioning. The application does not know physical block addresses."]],
["distributed","One object, many storage nodes",["The online shop uploads products/shirt.jpg (2 MB) by key. In an illustrative replicated object storage system the service chooses three storage nodes and stores a full copy on each. If one node is unavailable, the service may read another copy, assuming the service and a readable copy remain available. Applications still use one key. Replication is one protection method; erasure coding instead stores data and recovery fragments. This is not an Amazon S3 internal implementation diagram. Ceph RGW and MinIO provide object interfaces."]],
["object-apps","Object storage: applications",old.teaching[6].summary],
["update","Change one city: what gets written?",["A customer changes their city from Milan to Turin in a profile containing Name: Alex, City: Milan, Country: Italy. In the block example each field is in its own illustrative logical block; the entire affected block including padding is written, not merely five bytes. In the file example the equal-length five-byte city range is overwritten in profile.txt (offset 17 in the ASCII record). In conventional object PUT, the full replacement profile is sent, including unchanged name and country. Specialized object APIs may differ. This is a logical interface example, not measured physical writes."]],
["compare","Compare the three interfaces",old.teaching[9].summary],
["shop","Online shop: order #1042",["The database handles orders and payments (block storage, AWS EBS); employees share invoices (file storage, AWS EFS); customers retrieve independent product media (object storage, Amazon S3). One application can use all three interfaces."]],
["tech","Kubernetes storage technologies",["AWS EBS: Block; AWS EFS: File; Amazon S3: Object; Longhorn: primarily block, RWX through NFS; Ceph RBD: block; CephFS: file; Ceph RGW: object; MinIO: object; NFS: file-access protocol. Ceph can provide all three interfaces."]],
["quiz","Test your understanding",["Three understanding checks from the new lesson: an empty EBS volume; filesystem ownership on NFS; and selecting storage for database orders, shared invoices and product photographs."]],
["rule","Remember the simple rule",["Ask how the application needs to access data: a disk with numbered locations, a shared directory of files, or independent objects requested by name through an API. Choose for workload, latency, sharing and update pattern, not a universal speed ranking."]]
];
const steps=scenes.map(s=>s[1]),ids=scenes.map(s=>s[0]);
const T=(x,y,s,size=24,color=ink,weight=600,anchor="middle")=>`<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${color}" text-anchor="${anchor}">${A.escape(String(s))}</text>`;
const tint=c=>`color-mix(in srgb, ${c} ${c===gray?17:24}%, var(--surface))`;
const R=(x,y,w,h,c=gray,f=tint(c),sw=2.2)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${f}" stroke="${c}" stroke-width="${sw}"/>`;
const I=(k,x,y,z,c)=>k==="image"?`<svg x="${x}" y="${y}" width="${z}" height="${z}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="3" width="19" height="18" rx="2"/><circle cx="8" cy="8" r="2"/><path d="M3 17l6-6 4 4 3-3 5 5"/></svg>`:window.StorageIcons(k,`x="${x}" y="${y}" width="${z}" height="${z}" style="color:${c};width:${z}px;height:${z}px"`);
const B=(x,y,w,h,name,sub="",c=blue,k="",active=false)=>R(x,y,w,h,active?green:c,tint(c),active?3.4:2.4)+A.labelBlock({x,y,w,h,padX:16,padY:6,gap:14,iconSize:40,icon:k?(ix,iy,z)=>I(k,ix,iy,z,c):undefined,rows:[{text:name,size:27,min:22,weight:700,color:ink},...(sub?[{text:sub,size:20,min:16,color:muted,weight:500}]:[])]});
const C=(x,y,w,h,v,c=gray,active=false)=>R(x,y,w,h,c,active?c:c===gray?surface:tint(c),active?3:1.6)+T(x+w/2,y+h*.63,v,Math.min(26,w*.35),active?"#ffffff":ink,700);
const line=(key,d,c=blue,motion=false,finite=false)=>{const id="foundation-"+key;let packets=motion?A.connector.packet(d,c,undefined,{scale:1.45,spacing:52}):"";if(finite)packets=packets.replaceAll('repeatCount="indefinite"','repeatCount="1"').replace(/begin="-([0-9.]+)s"/g,(_,n)=>'begin="'+(Number(n)*.35).toFixed(3)+'s"');return `<g data-flow-id="${key}"><defs>${A.connector.arrowMarker(id,c)}</defs><path d="${d}" fill="none" stroke="${c}" stroke-width="3.3" ${A.connector.wireAttrs(d)} marker-end="url(#${id})"/>${packets}</g>`};
const svg=(id,q)=>A.render({sceneId:id,title:steps[ids.indexOf(id)]||id,viewBox:[0,0,1200,510],nodes:[],flows:[]}).replace("</svg>",q+"</svg>");
const disk=(x,y,w,h,vals,cols,highlight=()=>false,label="Block device",colors=()=>gray)=>{let q=R(x,y,w,h,gray,tint(gray))+T(x+w/2,y+38,label,27,ink,700);let gap=10,cw=(w-36-(cols-1)*gap)/cols,rows=Math.ceil(vals.length/cols),ch=(h-62-(rows-1)*gap)/rows;vals.forEach((v,i)=>{let active=highlight(i),c=colors(i);q+=`<g data-block="${i}" data-value="${A.escape(v)}" data-updated="${active}">`+C(x+18+i%cols*(cw+gap),y+53+Math.floor(i/cols)*(ch+gap),cw,ch,v,c,active)+"</g>"});return q};
const fileCard=(x,y,w,h,n,s,c=gold,active=false)=>B(x,y,w,h,n,s,c,"file",active);
const folder=(x,y,w,h,name)=>`<path d="M${x} ${y+16}V${y}H${x+w*.37}L${x+w*.48} ${y+16}H${x+w}V${y+h}H${x}Z" fill="${tint(gold)}" stroke="${gold}" stroke-width="2.5"/>`+T(x+w/2,y+h*.68,name,25,ink,700);
// Source-faithful product illustrations from the original teaching scene.
function productPicture(i,x,y,z){
 const shapes=[
 '<path d="M21 7L7 15L2 30L15 36L20 27V59H44V27L49 36L62 30L57 15L43 7Q32 24 21 7Z" fill="#60a5fa" stroke="#326ce5" stroke-width="1.5"/>',
 '<path d="M6 17H24L34 34L56 40Q64 44 59 53H5Z" fill="#cbd5e1" stroke="#64748b" stroke-width="2"/><path d="M5 46H59M24 25L32 23M28 31L36 29" stroke="#64748b" stroke-width="2"/>',
 '<rect x="24" y="1" width="16" height="62" rx="5" fill="#94a3b8"/><circle cx="32" cy="32" r="20" fill="#f1f5f9" stroke="#475569" stroke-width="3"/><path d="M32 20V32L42 38" stroke="#475569" stroke-width="2" fill="none"/>',
 '<rect x="8" y="22" width="48" height="38" rx="7" fill="#c49a6c" stroke="#92400e" stroke-width="2"/><path d="M21 24V15Q32-4 43 15V24" fill="none" stroke="#92400e" stroke-width="3"/>',
 '<path d="M11 41Q9 11 34 10Q54 12 53 41Z" fill="#86c7a2" stroke="#16804a" stroke-width="2"/><ellipse cx="40" cy="44" rx="23" ry="7" fill="#86c7a2" stroke="#16804a"/>'
 ];
 return `<svg x="${x}" y="${y}" width="${z}" height="${z}" viewBox="0 0 64 64" aria-hidden="true">${shapes[i]}</svg>`;
}
const quizData=[
{q:["A new, empty EBS volume is attached to Linux.","What does Linux initially receive?"],opts:["A shared folder containing files","A block device exposing numbered storage locations","A collection of objects accessible through HTTP"],answer:1,why:"A new empty EBS volume exposes a block device; create and mount a filesystem if needed."},
{q:["Two workers access a single NFS server.","Where is ext4 used to manage the shared disk?"],opts:["Both workers independently mount it with ext4","The server manages ext4; workers use NFS","NFS eliminates the need for any underlying filesystem"],answer:1,why:"The backing filesystem is managed on the NFS server in this example."},
{q:["PostgreSQL orders, shared invoices, product photographs.","Which storage interface fits each workload?"],opts:["Object, Block, File","Block, File, Object","File, Object, Block","Block storage for everything"],answer:1,why:"Block exposes addresses, file exposes shared files, object exposes keyed API objects."}
];
function render(a){
const id=ids[a.step];let q="",v=Array.from({length:8},(_,i)=>String.fromCharCode(65+i));
switch(id){

case "overview":{
 q=B(315,12,570,80,"Our online shop","Three everyday storage needs",blue,"globe");
 const tasks=[["Save a delivery address","Milan → Turin","Block storage",blue,"database"],["Share an invoice","Two employees","File storage",gold,"folder"],["Display product photos","Thousands of customers","Object storage",green,"image"]];
 tasks.forEach((v,i)=>{const x=24+i*398,center=x+178;q+=line("opening-"+i,`M${430+i*170} 98V132H${center}V171`,v[3],true)+R(x,177,356,270,v[3],tint(v[3]),2.5)+I(v[4],center-33,197,66,v[3])+T(center,302,v[0],23,ink,750)+T(center,337,v[1],20,muted,650)+R(x+18,369,320,58,v[3],surface)+T(center,405,v[2],26,v[3],750)});
 q+=T(600,485,"Same business. Different ways to access stored data.",24,ink,700);break}
case "basics":{
 const cols=[["Data","Turin","A word encoded as bytes",blue],["Block","Block 3","A numbered storage region",purple],["Filesystem","profile.txt","Organizes named files",gold]];
 cols.forEach((v,i)=>{const x=24+i*398;q+=R(x,35,356,410,v[3],tint(v[3]),2)+T(x+178,82,v[0],30,ink,750)+R(x+24,113,308,215,v[3],surface);
 if(i===0){["T","u","r","i","n"].forEach((ch,j)=>q+=C(x+41+j*55,156,50,73,ch,blue));q+=T(x+178,273,"5 ASCII bytes",22,blue,700)}
 if(i===1){[0,1,2,3].forEach((n,j)=>q+=C(x+37+j*73,162,66,79,String(n),purple,n===3));q+=T(x+178,273,"Fixed-size addressable unit",20,purple,700)}
 if(i===2){q+=I("folder",x+139,133,78,gold)+T(x+178,250,"profile.txt",26,ink,700)+T(x+178,283,"Name + contents",20,gold,650)}
 q+=T(x+178,365,v[1],24,v[3],750)+T(x+178,400,v[2],19,ink,650)});
 q+=T(600,486,"The device stores bytes; software gives those bytes meaning.",24,ink,700);break}
case "format-mount":{
 const stages=[["1. Empty device","/dev/sdb","No filesystem",blue],["2. Create filesystem","ext4","Organize files and blocks",gold],["3. Mount filesystem","/data","Access profile.txt",green]];
 stages.forEach((v,i)=>{const x=24+i*398;q+=R(x,45,356,372,v[3],tint(v[3]),2)+T(x+178,88,v[0],25,ink,750)+R(x+22,117,312,211,v[3],surface);
 if(i<2){q+=T(x+178,154,v[1],28,v[3],750);for(let j=0;j<6;j++)q+=C(x+43+j%3*91,175+Math.floor(j/3)*63,80,54,i===1&&j===0?"FS":String(j),v[3],i===1&&j===0)}
 else{q+=I("folder",x+139,132,78,green)+T(x+178,237,"/data/profile.txt",24,green,750)+T(x+178,274,"City: Turin",22,ink,650)}
 q+=T(x+178,373,v[2],22,ink,650)});
 q+=line("format-step","M382 233H416",gold)+line("mount-step","M780 233H814",green)+T(600,467,"Format only a new empty disk. Mount an existing filesystem without formatting.",22,muted,650);break}
case "block-intro":
 q=T(600,35,"A disk with numbered storage locations",32,ink,700);
 q+=B(38,142,344,142,"Computer","Read / write a block",blue,"cpu")+line("intro-block","M382 213H482",blue,true);
 q+=R(490,90,680,345,blue,tint(blue))+T(830,128,"Block device",30,ink,700);
 for(let i=0;i<8;i++){const x=518+i%4*158,y=153+Math.floor(i/4)*112;q+=C(x,y,142,94,String(i),blue,i===3)}
 q+=T(600,481,"The client can create its own filesystem",25,blue,650);break;
case "file-basics":{
 q+=R(20,18,558,470,gray,surface,2)+T(299,53,"File hierarchy",27,ink,750);
 q+=B(42,72,514,65,"/  Root directory","",gold,"folder");
 q+=line("root-docs","M92 137V171H130",gold)+B(140,145,400,65,"Documents","",gold,"folder");
 q+=line("docs-work","M177 210V246H212",gold)+B(222,221,318,65,"Work","",gold,"folder");
 q+=line("work-report","M261 286V321H290",blue)+B(300,297,240,65,"Report.pdf","",blue,"file");
 q+=line("root-pics","M92 171V413H130",gray)+B(140,382,400,65,"Pictures / Vacation.jpg","",green,"folder");
 q+=R(600,18,580,470,gold,tint(gold),2)+T(890,53,"Same file interface",27,ink,750);
 [["Local","ext4 / APFS / NTFS"],["Network","NFS / SMB"],["Distributed","CephFS / Lustre"],["Remote & sync","WebDAV / SSHFS / Drive"]].forEach((a,i)=>{q+=R(620,76+i*97,540,80,gold,surface,1.5)+T(640,105+i*97,a[0],22,ink,750,"start")+T(640,135+i*97,a[1],20,gold,650,"start")});
 break}
case "file-intro":
 q=T(600,35,"A shared directory with named files",32,ink,700);
 [0,1].forEach(i=>{let y=88+i*196;q+=B(30,y,355,124,"Computer "+(i+1),"/shared",blue,"box")+line("intro-file-"+i,`M385 ${y+62}H430V${i?326:178}H482`,gold,true)});
 q+=R(490,87,680,345,gold,tint(gold))+T(830,127,"Shared filesystem",30,ink,700)+folder(515,150,630,258,"");
 ["report.pdf","photo.jpg","data.csv"].forEach((n,i)=>q+=fileCard(540,190+i*63,580,52,n,"",gold));
 q+=T(600,481,"The storage server manages the backing filesystem",25,gold,650);break;
case "object-intro":
 q=T(600,35,"Store and retrieve independently named objects",32,ink,700);
 q+=B(30,151,344,130,"Web application","PUT / GET",blue,"globe")+line("intro-object","M374 216H482",green,true)+T(430,192,"API",22,green,700);
 q+=R(490,87,680,345,green,tint(green))+T(830,127,"Bucket",30,ink,700);
 ["shirt.jpg","shoe.jpg","watch.jpg"].forEach((n,i)=>{const x=516+i*211;q+=R(x,157,196,237,green,surface)+productPicture(i,x+49,177,98)+T(x+98,307,n,24,ink,700)+T(x+98,342,"Key + data",21,green,650)+T(x+98,368,"Metadata",19,muted,550)});
 q+=T(600,481,"Access objects by key, without a filesystem mount",25,green,650);break;
case "shop-start":
 q=B(315,12,570,102,"Online shop","100 products",blue,"globe");
 q+=line("shop-nfs","M600 114V196",blue,true)+T(624,161,"NFS",24,blue,700,"start");
 q+=R(25,204,1150,284,gold,"#fff4dc",2.5)+T(600,245,"NFS server — /products/images/",30,"#92400e",700);
 ["shirt.jpg","shoe.jpg","watch.jpg","bag.jpg","hat.jpg"].forEach((n,i)=>{const x=46+i*225;q+=`<g data-product-photo="${n}">`+R(x,267,208,198,"#d97706","#fff",1.7)+productPicture(i,x+42,280,124)+T(x+104,444,n,24,"#334155",700)+"</g>"});
 break;
case "ssd":
 q=R(35,100,340,300,"#475569","#26364a",2.5)+R(49,114,312,272,"#64748b","#182535",2)+T(205,163,"SOLID STATE DRIVE",21,"#a8c0dc",700)+T(205,220,"1 TB",52,"#fff",750)+T(205,257,"SSD",25,"#c9ddf8",700)+R(86,287,238,60,"#64748b","#334155",1.3)+T(205,324,"Physical storage",21,"#e6edf7",600)+[0,1,2,3,4,5,6,7].map(i=>'<rect x="'+(111+i*24)+'" y="376" width="16" height="22" rx="2" fill="#d2a84a"/>').join("")+line("exposes","M375 245H442",blue)+disk(450,28,720,450,Array.from({length:24},(_,i)=>String(i)),8,()=>false,"Logical blocks",()=>blue);break;
case "rw":{
 const phase=a.blockPhase,read=a.blockOp==="read",write=a.blockOp==="write",active=read||write,target=a.blockTarget,values=a.blockValues,stored=values[target],payload=a.blockPayload,request=phase==="request",response=phase==="response",done=phase==="done",c=request?(write?green:blue):green;
 const status=!active?"Choose an operation below":request?(write?"Writing "+payload+" to block "+target:"Reading block "+target):response?(write?"Device confirms the write":"Device returns the stored bytes"):read?"Received: "+stored:"Write completed: "+payload;
 q+=R(130,12,940,108,blue,tint(blue),2.4)+I("cpu",157,40,44,blue)+T(600,48,"Operating system",29,ink,750)+T(600,86,status,25,active&&done?green:ink,650);
 q+=R(90,294,1020,174,gray,tint(gray),2)+T(112,322,"Block device",26,ink,750,"start")+T(1088,322,"Logical addresses",19,muted,650,"end");
 for(let i=0;i<4;i++){const x=112+i*250,on=active&&i===target,filled=values[i]!=="—",col=on?c:filled?blue:gray;
  q+=`<g data-block="${i}" data-value="${values[i]}" data-updated="${on&&done&&write}" data-selected="${on}">`+R(x,335,232,115,col,on&&done?col:filled?tint(blue):surface,on?3:1.6)+T(x+116,364,"Block "+i,20,on&&done?"#fff":muted,650)+T(x+116,414,values[i],38,on&&done?"#fff":ink,750)+"</g>";
 }
 if(active){
  const x=228+target*250,down=`M${x} 126V329`,up=`M${x} 329V126`,label=request?(write?"WRITE block "+target:"READ block "+target):write?"ACK · saved":"Return "+stored;
  const left=target>=2,tx=x+(left?-115:115),align=left?"end":"start",motionPath=request?`M${x} 148V306`:`M${x} 306V148`;
  q+=`<g data-rw-phase="${phase}" data-rw-operation="${a.blockOp}" data-rw-target="${target}">`+line(request?"rw-request":"rw-response",request?down:up,c,false)+T(tx,194,label,25,c,750,align)+T(tx,225,request?(write?"Address + data":"Address only"):write?"Write acknowledgement":"Data from that block",19,muted,650,align);
  if(!done){
   const packet=request?(write?payload:"READ "+target):write?"ACK":stored;
   q+=`<g data-rw-packet="true" aria-hidden="true">`+R(-67,-21,134,42,c,"#fff",2.5)+T(0,8,packet,23,c,750)+`<animateMotion data-rw-motion="true" dur="1.15s" repeatCount="1" calcMode="linear" fill="freeze" path="${motionPath}"/></g>`;
  }
  q+="</g>";
 }
 q+=T(600,499,"Words represent stored bytes. Each real block holds many bytes.",19,muted,600);
 break}

case "files":{
 const cards=[["report.pdf","2 MB","PDF",blue,[0,1]],["photo.jpg","5 MB","JPG",green,[3,4,7]],["database.db","500 MB","DB",purple,[8,9,10,11]]];
 const bx=n=>60+n*90;
 q+=R(32,8,1136,120,gray,surface)+I("folder",51,19,30,gold)+T(94,41,"Documents",24,ink,750,"start");
 cards.forEach((f,i)=>{const x=52+i*373,c=f[3];q+=B(x,53,350,62,f[0],f[1],c,["file","image","database"][i])+line("file-meta-"+i,`M${x+175} 120V160`,c)});
 q+=R(32,164,1136,115,gray,tint(gray))+T(600,191,"Filesystem Metadata & Inode Map",25,ink,750);
 cards.forEach((f,i)=>{const x=52+i*373,c=f[3];q+=R(x,205,350,58,c,tint(c))+T(x+175,227,"/Documents/"+f[0],18,ink,650)+T(x+175,250,"→ ["+f[4].join(", ")+"]",19,c,750)});
 cards.forEach((f,i)=>{const x=227+i*373,c=f[3],ys=304;const xs=f[4].map(n=>bx(n)+42);q+=`<path d="M${x} 280V${ys}M${Math.min(x,...xs)} ${ys}H${Math.max(x,...xs)}" fill="none" stroke="${c}" stroke-width="2.5"/>`;f[4].forEach(n=>q+=line("named-block-"+n,`M${bx(n)+42} ${ys}V340`,c))});
 q+=R(32,346,1136,137,gray,tint(gray));for(let n=0;n<12;n++){const f=cards.find(f=>f[4].includes(n)),c=f?f[3]:gray,x=bx(n);q+=R(x,354,84,66,c,f?tint(c):surface)+T(x+42,375,"Block "+String(n).padStart(2,"0"),14,muted,650)+T(x+42,402,f?f[2]:"0x…",19,f?c:muted,750)}
 q+=T(600,443,"Raw block device · schematic allocation, not to scale",21,ink,750)+T(600,470,"Hardware only sees numbered blocks — no names, no folders, no file types.",19,muted,650);break}
case "allocation":{
 const map=[[1,2,9],[4,5,6],[11,12,14,15]],names=["report.pdf","photo.jpg","database.db"],cs=[blue,green,purple],j=a.fileSelect,c=cs[j],targets=map[j];
 const cellX=58,cw=126.75,gap=10,center=i=>cellX+(i%8)*(cw+gap)+cw/2;
 const upper=targets.filter(i=>i<8),lower=targets.filter(i=>i>=8);
 // Stable file cards and actual address cells. Two dedicated routing lanes prevent
 // packets or arrows from crossing any unrelated block or its number.
 names.forEach((n,i)=>q+=`<g data-allocation-file="${i}" opacity="${i===j?1:.57}">`+B(24+i*398,8,356,72,n,"",cs[i],["file","image","database"][i],false)+"</g>");
 q+=line("selected-file",`M${202+j*398} 86V104H600V128`,c,true);
 q+=B(315,134,570,80,"Filesystem","Locate blocks "+targets.join(", "),gold,"folder");
 q+=R(40,272,1120,225,gray,tint(gray))+T(59,298,"Allocated logical blocks",23,ink,700,"start");
 const shaft=d=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`;
 const packetPath=(i,d)=>`<g data-allocation-target="${i}" data-allocation-route="${d}">${A.connector.packet(d,c,Math.max(1.2,A.connector.pathLength(d)/245),{scale:1.28,spacing:200})}</g>`;
 let routes="",packets="";
 if(upper.length){
  const origin=510,busY=318,stopY=332,min=Math.min(origin,...upper.map(center)),max=Math.max(origin,...upper.map(center));
  routes+=shaft(`M${origin} 214V${busY}`)+shaft(`M${min} ${busY}H${max}`);
  upper.forEach(i=>{const x=center(i);routes+=line("allocation-block-"+i,`M${x} ${busY}V${stopY}`,c);packets+=packetPath(i,`M${origin} 214V${busY}H${x}V${stopY}`)});
 }
 if(lower.length){
  const origin=690,busY=412,stopY=430,outer=1178,min=Math.min(...lower.map(center));
  routes+=shaft(`M${origin} 214V242H${outer}V${busY}H${min}`);
  lower.forEach(i=>{const x=center(i);routes+=line("allocation-block-"+i,`M${x} ${busY}V${stopY}`,c);packets+=packetPath(i,`M${origin} 214V242H${outer}V${busY}H${x}V${stopY}`)});
 }
 q+=routes;
 for(let i=0;i<16;i++){
  const owner=map.findIndex(m=>m.includes(i)),selected=targets.includes(i),x=cellX+i%8*(cw+gap),y=i<8?338:436;
  q+=`<g data-block="${i}" data-value="${i}" data-updated="${selected}" data-file-owner="${owner}">`+C(x,y,cw,52,String(i),owner>=0?cs[owner]:gray,selected)+"</g>";
 }
 q+=packets;break}
case "stack":{
 const colors=[blue,gold,green],names=["profile.txt","invoice.pdf","photo.jpg"],mapping=[[1,2],[4,5],[7,8,9]];
 q+=R(24,7,1152,491,gray,surface,1.8)+T(600,37,"One computer",25,ink,750);
 [0,1,2].forEach(i=>{const x=66+i*385;q+=B(x,53,298,80,names[i],["City: Turin","Order #1042","Product image"][i],colors[i],"file")+line("file-io-"+i,`M${x+149} 137V198`,colors[i],true)});
 q+=T(52,173,"File I/O",20,blue,700,"start")+R(65,204,1070,98,gold,tint(gold))+T(600,231,"ext4 filesystem",26,ink,750);
 [0,1,2].forEach(i=>q+=T(215+i*385,272,names[i]+" → "+mapping[i].join(", "),20,colors[i],700));
 q+=T(52,338,"Block I/O",20,purple,700,"start")+R(65,361,1070,119,gray,tint(gray))+T(600,473,"SSD · /dev/sdb",18,ink,700);
 [0,1,2].forEach(i=>mapping[i].forEach(n=>{const x=108+n*82;q+=line("block-io-"+n,`M${215+i*385} 307V${316+i*12}H${x+38}V389`,colors[i],true)}));
 for(let n=0;n<12;n++){const i=mapping.findIndex(a=>a.includes(n));q+=R(108+n*82,395,76,58,i>=0?colors[i]:gray,i>=0?tint(colors[i]):surface,1.6)+T(146+n*82,417,String(n),17,ink,650)+T(146+n*82,439,i>=0?["Profile","Invoice","Photo"][i]:"—",15,ink,650)}
 break}
case "remote":{
 const remote=a.remoteMode==="remote",c=remote?purple:blue;
 // Physical boundaries, identical client-visible interface, two alternative backing locations.
 const hardware=(x,y,w,h,active,label)=>R(x,y,w,h,active?blue:gray,active?"#26364a":"#475569",2)+T(x+w/2,y+25,label,18,"#fff",700)+Array.from({length:3},(_,i)=>'<rect x="'+(x+15+i*(w-30)/3)+'" y="'+(y+h-20)+'" width="'+((w-42)/3)+'" height="9" rx="3" fill="'+(active?"#80b7ff":"#a8b4c5")+'"/>').join("");
 q+=R(20,12,560,486,blue,tint(gray),2.5)+T(45,45,"Your computer",28,ink,700,"start");
 // A monitor/terminal with a stable Linux device view. The interface does not move.
 q+=R(48,68,504,134,"#34465b","#26364a",2)+R(61,80,478,108,"#58708b","#eaf2ff",1.3)+I("cpu",79,92,42,blue)+T(137,113,"Linux",27,"#172538",700,"start")+T(137,143,"/dev/sdb",26,"#1d4ed8",700,"start")+T(137,170,"READ block 3",20,"#334155",650,"start");
 q+='<path d="M275 203v12h50v-12 M254 220h92" fill="none" stroke="#64748b" stroke-width="5" stroke-linecap="round"/>';
 q+=R(48,282,504,192,remote?gray:blue,remote?tint(gray):tint(blue),remote?1.8:3)+T(70,314,"Internal SSD",25,ink,700,"start")+T(70,339,"Inside your computer",18,muted,550,"start");
 q+=hardware(69,362,157,92,!remote,"SSD");
 for(let i=0;i<6;i++){const x=242+i*48;q+=`<g data-local-block="${i}">`+C(x,383,42,58,String(i),!remote&&i===3?blue:gray,!remote&&i===3)+"</g>"}
 q+=T(242,369,"Logical blocks",18,muted,650,"start");
 q+=R(792,12,388,486,remote?purple:gray,remote?tint(purple):tint(gray),remote?3:1.8)+T(812,45,"Storage server",28,ink,700,"start");
 // Separate rack-like equipment and a logical volume; no claim about physical block placement.
 q+=hardware(814,64,344,66,remote,"Storage system")+hardware(814,138,344,57,remote,"Network interface");
 q+=R(814,249,344,134,remote?purple:gray,surface,remote?2.8:1.6)+T(830,276,"Remote volume",23,ink,700,"start");
 for(let i=0;i<6;i++){const x=830+i*53;q+=`<g data-remote-block="${i}">`+C(x,302,46,61,String(i),remote&&i===3?purple:gray,remote&&i===3)+"</g>"}
 q+=hardware(814,400,344,74,remote,"Backing storage");
 q+=T(686,77,"Network",23,remote?purple:muted,700)+I("network",664,90,44,remote?purple:gray);
 const localPath="M407 208V377",remotePath="M558 156H760V222H1012V296";
 // Local route goes through the internal SSD boundary; remote route crosses the open network gap.
 if(remote){q+=line("remote-block3",remotePath,purple,true)+T(686,207,"Block I/O",20,purple,700)+T(685,253,"Outside",19,muted,650)}
 else{q+=line("local-block3",localPath,blue,true)+T(389,249,"Local I/O",20,blue,700,"end")}
 q+=`<g data-storage-mode="${a.remoteMode}" data-target-address="3"></g>`;
 break}
case "local":
 [0,1].forEach(i=>{let x=24+i*598;q+=R(x,10,552,482,gray,tint(gray))+T(x+276,43,"Computer "+(i+1),28,ink,700)+B(x+24,60,504,79,"Application","",blue,"box")+line("app-"+i,`M${x+276} 139V175`,blue)+B(x+24,180,504,81,"ext4 filesystem",i?"Independent filesystem":"report.pdf",gold,"folder")+line("local-"+i,`M${x+276} 261V304`,blue)+disk(x+24,310,504,160,["0","1","2","3","4","5"],6,j=>i===0&&j===2,"Local SSD",()=>blue)});break;
case "conflict":{
 const pending=a.conflictPending,step=a.conflict,paths=["M302 132V190H510V292","M898 132V211H550V292"];
 [0,1].forEach(i=>{const x=28+i*596,c=i?purple:blue;
  const sub=i===0?(step>=1?"Allocated block 3 · invoice.pdf":pending===1?"Writing invoice.pdf":"Block 3 is free"):(step===2?"Also allocated block 3 · photo.jpg":pending===2?"Writing photo.jpg using stale metadata":step===1?"Still sees block 3 as free":"Block 3 is free");
  q+=B(x,12,548,120,"Computer "+(i+1)+" — ext4",sub,c,"folder");
 });
 q+=R(40,245,1120,222,gray,tint(gray))+T(59,278,"Same shared block device",26,ink,700,"start");
 const cw=126.75;
 for(let i=0;i<8;i++){const x=58+i*(cw+10),on=i===3&&step>0,c=on?(step===2?red:blue):gray;
 q+=`<g data-conflict-block="${i}" data-value="${i===3?(step===0?"Free":step===1?"Invoice":"Photo"):"—"}" data-updated="${on}">`+R(x,298,cw,150,c,on?c:surface,on?3:1.6)+T(x+cw/2,331,"Block "+i,19,on?"#fff":muted,650)+T(x+cw/2,390,i===3?(step===0?"Free":step===1?"Invoice":"Photo"):"—",26,on?"#fff":ink,700)+"</g>";
 }
 [0,1].forEach(i=>{if(step>=i+1||pending===i+1){
  const c=i?purple:blue,path=paths[i];q+=line("conflict-"+i,path,c,false);
  if(pending===i+1)q+=`<g data-conflict-packet="${i}" aria-hidden="true"><circle r="12" fill="${c}" opacity=".18"/><circle r="8" fill="#fff" stroke="${c}" stroke-width="2.8"/><circle r="3" fill="${c}"/><animateMotion path="${path}" dur="1.25s" calcMode="linear" repeatCount="1" fill="freeze"/></g>`;
 }});
 const status=pending===1?"Computer 1 writes to block 3":pending===2?"Computer 2 writes to the same block": ["Both see block 3 as free","Computer 2 has stale allocation information","Possible overwritten data / corrupted metadata"][step];
 q+=T(600,501,status,23,step===2?red:ink,700)+`<g data-conflict-state="${step}" data-conflict-pending="${pending}"></g>`;break}
case "server":{
 const phase=a.serverPhase,stored=phase==="stored",started=phase!=="idle",allocated=["allocate","write","stored"].includes(phase),colors=[blue,purple],names=["invoice.pdf","photo.jpg"],targets=[3,5],shortNames=["PDF","JPG"],centers=[829,967];
 const requestPaths=["M384 187H438V91H568","M384 432H496V125H568"];
 const fsPaths=centers.map(x=>`M${x} 156V185`),diskPaths=centers.map(x=>`M${x} 282V370`);
 // Use shared arrow geometry and finite, linear first-arrival packets.
 const flow=(name,path,i,stage,duration)=>{const c=colors[i],active=phase===stage;
  let m=line(name,path,started?c:gray,stored);
  if(active)m+=`<g data-server-packet="${stage}-${i}" aria-hidden="true"><circle r="12" fill="${c}" opacity=".18"/><circle r="8" fill="#fff" stroke="${c}" stroke-width="2.8"/><circle r="3" fill="${c}"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.04;.96;1" dur="${duration}s" fill="freeze"/><animateMotion path="${path}" dur="${duration}s" calcMode="linear" repeatCount="1" fill="freeze"/></g>`;
  return m;
 };
 [0,1].forEach(i=>{const y=25+i*245,c=colors[i];
  q+=R(20,y,376,216,c,tint(c),2.3)+T(208,y+35,"Computer "+(i+1),26,ink,700);
  q+=B(38,y+49,340,65,"Application","Create "+names[i],c,"box");
  q+=line("client-app-"+i,`M208 ${y+114}V${y+126}`,c,false)+B(38,y+130,340,64,"NFS client","",c);
 });
 q+=R(554,12,626,480,gray,tint(gray))+T(867,45,"Storage server",28,ink,700);
 q+=R(574,60,586,90,purple,tint(purple),2.2)+T(867,89,"NFS server",26,ink,700);
 q+=T(721,126,started?names[0]:"Client 1",20,blue,700)+T(1013,126,started?names[1]:"Client 2",20,purple,700);
 q+=R(574,191,586,85,gold,tint(gold),2.5)+T(867,219,"ext4 filesystem · /shared",24,ink,700);
 q+=T(718,253,allocated?"invoice.pdf → #3":"Allocate free blocks",19,blue,650)+T(1015,253,allocated?"photo.jpg → #5":"Allocate free blocks",19,purple,650);
 q+=R(574,317,586,154,gray,tint(gray))+T(592,345,"Backing disk",23,ink,700,"start");
 for(let i=0;i<8;i++){const owner=targets.indexOf(i),filled=stored&&owner>=0,c=filled?colors[owner]:gray,x=592+i*69;
  q+=`<g data-server-block="${i}" data-owner="${filled?owner:-1}" data-updated="${filled}">`+R(x,376,60,76,c,filled?c:surface,filled?3:1.6)+T(x+30,398,String(i),19,filled?"#fff":muted,650)+T(x+30,433,filled?shortNames[owner]:"—",20,filled?"#fff":muted,700)+"</g>";
 }
 [0,1].forEach(i=>{q+=flow("server-request-"+i,requestPaths[i],i,"request",1.3);q+=flow("server-allocate-"+i,fsPaths[i],i,"allocate",.65);q+=flow("server-write-"+i,diskPaths[i],i,"write",.9)});
 q+=`<g data-server-phase="${phase}"></g>`;
 q+=T(867,489,stored?"Both files stored in separate blocks":phase==="request"?"Receiving two file requests":phase==="allocate"?"Server assigns different free blocks":phase==="write"?"Writing data to assigned blocks":"Ready for two file requests",19,stored?green:ink,650);
 break}
case "shared":{
 [0,1].forEach(i=>{let x=25+i*760;q+=B(x,12,390,118,"Computer "+(i+1),"/shared/orders.txt",blue,"box",a.access.endsWith(String(i)))+T(x+195,161,"Last read: "+a.received[i],24,muted,600);if(a.access.endsWith(String(i))){const start=x+195,end=i?760:440,down=`M${start} 175V208H${end}V260`,up=`M${end} 260V208H${start}V175`;q+=line("nfs-operation",a.access.startsWith("read")?up:down,purple,true,true)+T(start+(i?-20:20),196,a.access.startsWith("read")?"READ":"WRITE",20,purple,700,i?"end":"start")}});
 q+=R(250,267,700,221,gold,tint(gold))+T(600,303,"NFS server · /shared",28,ink,700)+folder(280,325,640,145,"")+fileCard(315,365,570,80,"orders.txt",a.content,a.content==="Turin"?green:gold,a.content==="Turin");break}
case "ownership":
 [0,1].forEach(i=>{let x=24+i*598;q+=T(x+276,35,i?"NFS file storage":"Remote block storage",30,ink,700)+R(x,52,552,166,gray,tint(gray))+B(x+22,65,508,62,"Application","",blue,"box")+B(x+22,140,508,63,i?"NFS client":"ext4 filesystem","",i?purple:gold)+line("network-"+i,`M${x+276} 218V286`,i?purple:blue)+T(x+300,258,i?"File I/O":"Block I/O",22,i?purple:blue,700,"start")+R(x,292,552,198,gray,tint(gray));if(i)q+=B(x+22,307,508,57,"Server filesystem","",gold);q+=disk(x+22,i?375:322,508,i?101:154,["0","1","2","3","4","5"],6,()=>false,i?"Backing disk":"Remote block device",()=>blue)});break;
case "k8s":
 [0,1,2].forEach(i=>{let x=24+i*398,c=[blue,purple,green][i];q+=R(x,12,356,155,gray,tint(gray))+T(x+178,44,"Worker "+(i+1),26,ink,700)+B(x+16,57,324,88,["Billing Pod","Accounting Pod","Support Pod"][i],"/shared",c,"box")});
 q+=line("worker-0","M202 172V210H420V269",blue,true)+T(230,198,"WRITE",20,blue,700,"start")+line("worker-1","M600 269V173",purple,true)+T(623,231,"READ",20,purple,700,"start")+line("worker-2","M780 269V237H998V173",green,true)+T(875,225,"READ",20,green,700);
 q+=R(180,276,840,214,gray,tint(gray))+R(180,276,840,53,"#26364a","#26364a")+T(600,309,"NFS storage server",29,"#fff",700)+R(205,343,790,122,gold,tint(gold))+T(600,371,"Shared directory: /shared",23,gold,700)+fileCard(335,389,530,61,"invoice.pdf","One shared file",gold);break;
case "growth":{
 const scale=a.scale,n=scale===100?10:scale===1000000?30:60,total=scale===100?"200 MB":scale===1000000?"2 TB":"200 TB";
 q=B(28,22,400,115,"Online shop",scale.toLocaleString("en-US")+" products",blue,"globe")+T(920,51,total,43,green,700)+T(920,84,"2 MB per photograph",22,muted,500)+line("shop-files","M228 137V185",blue);
 q+=R(28,191,1144,298,gold,tint(gold))+T(600,227,"NFS · /products/images/",27,ink,700);
 for(let i=0;i<n;i++){let x=54+i%20*55,y=247+Math.floor(i/20)*73;q+=R(x,y,45,59,gold,surface,1.3)+I("file",x+8,y+12,29,gold)}break}
case "interface":
 [0,1].forEach(i=>{let x=24+i*598,c=i?green:gold;q+=T(x+276,39,i?"Object storage":"File storage",31,ink,700)+B(x+30,70,492,93,"Application","",blue,"box")+line("iface-"+i,`M${x+276} 163V248`,c)+T(x+300,215,i?"HTTP API":"NFS",23,c,700,"start")+B(x+14,255,524,105,i?"Object storage service":"Shared filesystem","",c,i?"cloud":"folder")+R(x+14,379,524,95,c,surface)+T(x+276,413,i?"Object key":"File path",20,muted,650)+T(x+276,447,i?"products/shirt.jpg":"/shared/products/shirt.jpg",23,ink,650)});break;
case "object":
 q=R(25,12,1150,480,green,tint(green))+T(600,53,"Object",33,ink,700)+R(48,75,1104,63,green,surface)+T(75,115,"Key",25,green,700,"start")+T(600,115,"products/shirt.jpg",29,ink,650);
 q+=R(48,160,490,306,green,surface)+T(293,199,"Data",28,green,700)+`<path d="M210 230L152 260L135 320L187 343L204 318V434H382V318L399 343L451 320L434 260L376 230Q293 296 210 230Z" fill="${tint(blue)}" stroke="${blue}" stroke-width="3"/>`;
 q+=R(559,160,593,306,green,surface)+T(855,200,"Metadata",28,green,700)+T(590,260,"Content-Type: image/jpeg",27,ink,600,"start")+T(590,325,"Size: 2 MB",27,ink,600,"start")+T(590,390,"Category: clothing",27,ink,600,"start");break;
case "bucket":
 q=R(25,12,1150,480,green,tint(green))+T(600,54,"Bucket: shop-storage",32,ink,700);
 [["products/shirt.jpg","2 MB"],["products/shoes.jpg","3 MB"],["videos/demo.mp4","800 MB"],["backups/db.zip","5 GB"]].forEach((f,i)=>q+=fileCard(50+i%2*570,85+Math.floor(i/2)*192,530,155,f[0],f[1],green));break;
case "api":{
 const j=a.objIndex,op=a.objOp,names=["shirt.jpg","shoe.jpg","watch.jpg"];
 const status=op==="get"?(a.objects[j]?"Image received":"Object not found"):op==="put"?"Upload completed":op==="delete"?"Delete completed":"Ready";
 q=B(290,10,620,92,"Web application",status,blue,"globe");
 if(op!=="idle"){q+=line("api-request","M490 102V222",blue,true,true)+line("api-response","M710 222V110",green,true,true)+T(467,169,op.toUpperCase()+" "+names[j],23,blue,700,"end")+T(732,169,op==="get"&&!a.objects[j]?"Not found":"Response",23,green,650,"start")}
 q+=R(25,230,1150,258,green,tint(green))+T(600,268,"Object storage bucket",29,ink,700);
 names.forEach((n,i)=>{q+=`<g data-object="${i}" data-present="${a.objects[i]}">`+R(50+i*380,294,340,165,i===j?green:gray,a.objects[i]?surface:tint(gray),i===j?3:1.5)+I("file",195+i*380,312,48,a.objects[i]?green:gray)+T(220+i*380,389,n,26,ink,700)+T(220+i*380,429,a.objects[i]?"Stored":"Not present",22,a.objects[i]?green:muted,650)+"</g>"});
 break}
case "distributed":
 q=B(60,12,460,110,"Online shop","PUT products/shirt.jpg",blue,"globe")+line("put","M526 68H674",blue,true)+B(680,12,460,110,"Object storage service","One object key",green,"cloud");
 [0,1,2].forEach(i=>{const x=24+i*398;q+=line("placement-"+i,`M${760+i*150} 122V${158+i*24}H${x+178}V275`,green,true)+R(x,282,356,190,gray,tint(gray))+T(x+178,318,"Storage node "+(i+1),26,ink,750)+R(x+18,334,320,120,green,surface)+productPicture(0,x+34,351,80)+T(x+132,386,"shirt.jpg",25,ink,700,"start")+T(x+132,420,"Copy · 2 MB",20,green,650,"start")});break;
case "update":{
 const mode=a.mode,c={block:blue,file:gold,object:green}[mode],whole=mode==="object",busy=a.updatePhase==="sending",done=a.modified,values=["Alex",done?"Turin":"Milan","Italy"],fields=["Name","City","Country"],scope=whole?3:1;
 const payload={block:"City: Turin",file:"Turin",object:"Name: Alex · City: Turin · Country: Italy"}[mode];
 q+=`<g data-update-mode="${mode}" data-update-phase="${busy?"sending":done?"done":"idle"}" data-transfer-units="${scope}" data-update-payload="${A.escape(payload)}"></g>`;
 q+=R(265,10,670,106,gray,surface,1.7)+T(600,37,"Customer changes delivery city",23,ink,700);
 q+=R(351,53,191,47,gray,tint(gray),1.5)+T(446,85,"Milan",29,muted,650)+line("city-edit","M557 76H642",blue)+R(657,53,191,47,blue,tint(blue),2.5)+T(752,85,"Turin",29,blue,750);
 q+=line("update-request","M600 122V279",busy||done?c:gray,false);
 q+=T(414,157,{block:"WRITE block 1",file:"WRITE profile.txt",object:"PUT profile.txt"}[mode],25,c,750,"end")+T(414,185,mode==="block"?"By block number":mode==="file"?"By file + byte offset":"By object key",19,muted,600,"end");
 q+=T(786,157,whole?"Whole object":mode==="block"?"One logical block":"Five changed bytes",24,c,750,"start")+T(786,185,whole?"All fields travel together":mode==="block"?"Includes unchanged block bytes":"Offset 17 · length 5",17,muted,600,"start");
 const packet=whole?R(-166,-26,332,52,c,"#fff",2.5)+R(-52,-20,104,40,c,tint(c),1.5)+T(-108,7,"Alex",21,ink,700)+T(0,7,"Turin",21,c,750)+T(108,7,"Italy",21,ink,700):R(-94,-26,188,52,c,"#fff",2.5)+(mode==="block"?T(0,-5,"Block 1",15,c,650)+T(0,17,"Turin",23,c,750):T(0,8,"Turin",26,c,750));
 if(!done)q+=`<g data-update-packet data-payload="${A.escape(payload)}" aria-hidden="true" transform="${busy?"":"translate(600 155)"}">${packet}${busy?'<animateMotion path="M600 150V250" dur="1.25s" calcMode="linear" repeatCount="1" fill="freeze"/>':""}</g>`;
 const unit=(i,body)=>`<g data-update-unit="${i}" data-value="${values[i]}" data-updated="${done&&(whole||i===1)}" data-changed="${done&&i===1}">${body}</g>`;
 if(mode==="block"){
  q+=R(155,284,890,164,gray,tint(gray),2)+T(178,314,"Block device",26,ink,750,"start")+T(1022,314,"Numbered locations",19,muted,650,"end");
  [0,1,2].forEach(i=>{const x=210+i*265,hot=done&&i===1;q+=unit(i,R(x,327,250,104,hot?c:gray,hot?c:surface,hot?3:1.6)+T(x+125,354,"Block "+i,19,hot?"#fff":muted,650)+T(x+125,401,values[i],32,hot?"#fff":ink,750))});
 }else{
  q+=R(155,284,890,164,c,tint(c),2)+I(mode==="file"?"folder":"cloud",174,296,29,c)+T(217,318,mode==="file"?"Shared filesystem":"Object storage bucket",25,ink,750,"start");
  q+=R(180,332,840,99,c,done&&whole?tint(c):surface,done&&whole?3.5:1.8)+I("file",197,345,30,c)+T(240,368,"profile.txt",21,ink,750,"start")+T(240,399,mode==="file"?"One file":"One object",17,c,650,"start");
  [440,600,800].forEach((x,i)=>{const hot=done&&i===1;q+=unit(i,((mode==="file"&&i===1)||hot?R(x-76,380,152,42,c,hot?c:tint(c),1.6):"")+T(x,369,fields[i],17,muted,650)+T(x,409,values[i],29,hot?"#fff":ink,750))});
 }
 q+=T(600,479,busy?"Saving…":done?(whole?"All three fields were sent. Only the city changed.":mode==="block"?"Only the affected block was written.":"Only the city’s byte range was written."):"Choose a storage type, then save Turin.",26,done?c:ink,750);
 q+=T(600,505,"Simplified logical writes; physical disk I/O may differ.",16,muted,550);break}
case "shop":
 q=B(330,10,540,78,"Online shop","Order #1042",blue,"globe");
 const data=[["PostgreSQL","Orders & payments","Block storage","AWS EBS",blue,"database"],["Shared files","Employee invoices","File storage","AWS EFS",gold,"folder"],["Product media","Images & videos","Object storage","Amazon S3",green,"file"]];
 data.forEach((d,i)=>{let x=24+i*398,on=a.shopPath===i;q+=line("shop-"+i,`M${420+i*180} 88V115H${x+178}V155`,on?d[4]:gray,on)+B(x,162,356,91,d[0],d[1],d[4],d[5],on)+line("store-"+i,`M${x+178} 253V319`,on?d[4]:gray,on)+R(x,326,356,166,d[4],tint(d[4]))+T(x+178,355,d[2],25,ink,700)+T(x+178,476,d[3],22,d[4],700);
 if(i===0)[1041,1042,1043].forEach((n,j)=>q+=C(x+19+j*109,380,100,60,n,blue,on&&n===1042));
 if(i===1)q+=folder(x+95,376,166,65,"Invoices");
 if(i===2)[0,1,2].forEach(j=>q+=I("file",x+42+j*105,380,57,green));
 });break;
case "tech":{
 const rows=[["AWS EBS","AWS EFS","Amazon S3"],["Longhorn","NFS / CephFS","Ceph RGW"],["Ceph RBD","Longhorn RWX (NFS)","MinIO"]];
 ["Block","File","Object"].forEach((n,i)=>{let x=24+i*398,c=[blue,gold,green][i];q+=R(x,15,356,475,c,tint(c))+T(x+178,58,n,32,ink,700);rows.forEach((r,j)=>q+=B(x+16,90+j*125,324,99,r[i],"",c))});break}
case "quiz":{
 const z=quizData[a.quiz];q=T(600,32,"Question "+(a.quiz+1)+" of 3",22,muted,650);z.q.forEach((t,i)=>q+=T(600,73+i*32,t,27,ink,700));z.opts.forEach((t,i)=>q+=B(90,140+i*65,1020,56,"ABCD"[i]+". "+t,"",a.answer===i?(i===z.answer?green:red):gray,"",a.answer===i&&i===z.answer));q+=T(600,425,a.answer===null?"Select an answer":a.answer===z.answer?"Correct!":"Not quite — try again",26,a.answer===z.answer?green:muted,700);if(a.answer!==null)q+=A.labelBlock({x:90,y:443,w:1020,h:57,padY:4,rows:[{text:z.why,size:22,min:18,color:ink,weight:500}]});break}
default:{const legacy={"block-apps":2,"file-apps":4,"object-apps":6,compare:9,rule:12}[id];if(legacy!==undefined)return old.render({...old.initial(),step:legacy});throw Error("Unknown scene "+id)}
}
return svg(id,q)}
const btn=(action,value,label,selected=false,disabled=false)=>`<button type="button" data-lesson-action="${action}" data-value="${value}" aria-pressed="${selected}" ${disabled?"disabled":""}>${A.escape(label)}</button>`;
function controls(a){let b=[],id=ids[a.step];switch(id){
case "rw":{const busy=a.blockPhase==="request"||a.blockPhase==="response";b=[btn("block","write1","Write Dog → 1",false,busy),btn("block","write3","Write Cat → 3",false,busy),btn("block","read1","Read block 1",false,busy),btn("block","read3","Read block 3",false,busy),btn("block","stop","Stop",false,!busy),btn("block","reset","Reset disk")];break;}
case "server":b=[btn("serverFlow","replay","Replay both writes"),btn("serverFlow","reset","Reset disk")];break;
case "remote":b=[btn("remoteMode","local","Read from local SSD",a.remoteMode==="local"),btn("remoteMode","remote","Read from remote volume",a.remoteMode==="remote")];break;
case "allocation":b=["report.pdf","photo.jpg","database.db"].map((n,i)=>btn("fileSelect",i,n,a.fileSelect===i));break;
case "conflict":b=[btn("conflict","advance",["Computer 1 saves invoice.pdf","Computer 2 saves photo.jpg","Write conflict demonstrated"][a.conflict],false,a.conflict===2||a.conflictPending>0),btn("conflict","reset","Reset example")];break;
case "shared":b=[btn("access","write0",'Computer 1: Write "Turin"'),btn("access","read0","Computer 1: Read"),btn("access","write1",'Computer 2: Write "Turin"'),btn("access","read1","Computer 2: Read"),btn("access","reset","Reset")];break;
case "growth":b=[100,1000000,100000000].map((n,i)=>btn("scale",n,["100","1 million","100 million"][i],a.scale===n));break;
case "api":b=["shirt.jpg","shoe.jpg","watch.jpg"].map((n,i)=>btn("objIndex",i,n,a.objIndex===i)).concat(["put","get","delete","reset"].map(n=>btn("objOp",n,n==="reset"?"Reset":n.toUpperCase(),a.objOp===n)));break;
case "update":b=["block","file","object"].map(n=>btn("mode",n,n[0].toUpperCase()+n.slice(1),a.mode===n)).concat(btn("update","change","Save Turin",false,a.modified||a.updatePhase==="sending"),btn("update","reset","Reset"));break;
case "shop":b=["Orders & payments","Staff documents","Product images"].map((n,i)=>btn("shop",i,n,a.shopPath===i));break;
case "quiz":b=quizData[a.quiz].opts.map((_,i)=>btn("answer",i,"ABCD"[i],a.answer===i)).concat(btn("quiz","next",a.quiz===2?"Restart quiz":"Next question",false,a.answer===null));break;
}
return b.length?'<div class="labctl" role="group" aria-label="Lesson interaction">'+b.join("")+"</div>":""}
function initial(){return {step:0,blockOp:"idle",blockPhase:"done",blockValues:["—","—","—","—"],blockTarget:1,blockPayload:"",remoteMode:"local",serverPhase:"idle",fileSelect:0,conflict:0,conflictPending:0,access:"idle",content:"Milan",received:["—","—"],scale:100,objIndex:2,objects:[true,true,false],objOp:"idle",mode:"block",modified:false,updatePhase:"idle",shopPath:0,quiz:0,answer:null}}
function onAction(a,k,v,defer=false){switch(k){
case "block":
 a.blockPhase="done";
 if(v==="reset"||v==="stop"){a.blockOp="idle";if(v==="reset")a.blockValues=["—","—","—","—"];break}
 a.blockTarget=Number(v.slice(-1));a.blockOp=v.startsWith("write")?"write":"read";a.blockPayload=a.blockTarget===1?"Dog":"Cat";
 if(!defer&&a.blockOp==="write")a.blockValues[a.blockTarget]=a.blockPayload;
 if(defer)a.blockPhase="request";break;
case "serverFlow":a.serverPhase=v==="reset"?"idle":"stored";break;
case "remoteMode":a.remoteMode=v==="remote"?"remote":"local";break;
case "fileSelect":a.fileSelect=Number(v);break;
case "conflict":a.conflictPending=0;a.conflict=v==="reset"?0:Math.min(2,a.conflict+1);break;
case "access":if(v==="reset"){a.access="idle";a.content="Milan";a.received=["—","—"]}else{a.access=v;if(v.startsWith("write"))a.content="Turin";else a.received[Number(v.slice(-1))]=a.content}break;
case "scale":a.scale=Number(v);break;
case "objIndex":a.objIndex=Number(v);a.objOp="idle";break;
case "objOp":if(v==="reset"){a.objects=[true,true,false];a.objIndex=2;a.objOp="idle"}else{a.objOp=v;if(v==="put")a.objects[a.objIndex]=true;if(v==="delete")a.objects[a.objIndex]=false}break;
case "mode":a.mode=v;a.modified=false;a.updatePhase="idle";break;
case "update":a.modified=v==="change";a.updatePhase=a.modified?"done":"idle";break;
case "shop":a.shopPath=Number(v);break;
case "answer":a.answer=Number(v);break;
case "quiz":a.quiz=(a.quiz+1)%3;a.answer=null;break;
}}
const teaching=scenes.map(([id,title,paragraphs])=>{const legacy={"block-apps":2,"file-apps":4,"object-apps":6,compare:9}[id];if(legacy!==undefined)return old.teaching[legacy];const extra=id==="allocation"?[{title:"File allocation",table:{headers:["File","Allocated blocks"],rows:[["report.pdf","1, 2, 9"],["photo.jpg","4, 5, 6"],["database.db","11, 12, 14, 15"]]}}]:id==="interface"?[{title:"Access examples",code:["/shared/products/shirt.jpg","GET /products/shirt.jpg"]}]:id==="quiz"?quizData.map(z=>({title:z.q.join(" "),bullets:z.opts,paragraphs:["Select an answer in the quiz to reveal the explanation."]})):[];return {summary:[paragraphs[0]],sections:[{title,paragraphs},...extra]}});

const keywords={
 "file-basics":["Directory hierarchy","File path and metadata","Local, network and distributed file access"],
 "basics":["Bytes represent data","Blocks have addresses","Filesystems give data names"],
 "format-mount":["Empty block device","Create a filesystem","Mount at a directory"],
 "block-intro":["Block device","Logical addresses","Client filesystem"],
 "file-intro":["Shared filesystem","File paths","Server-side filesystem"],
 "object-intro":["Object key","Bucket","API access"],
 "shop-start":["Product photographs","NFS","Shared directory"],
  "ssd": [
    "Logical blocks",
    "Block address",
    "Storage capacity"
  ],
  "rw": [
    "Random access",
    "Block read / write",
    "Independent block updates"
  ],
  "files": [
    "Files and directories",
    "Filesystem",
    "ext4 / XFS / APFS / NTFS"
  ],
  "allocation": [
    "Filesystem metadata",
    "Block allocation",
    "Non-contiguous blocks"
  ],
  "stack": [
    "File I/O",
    "File offsets",
    "Block I/O"
  ],
  "remote": [
    "Block-device interface",
    "Local I/O",
    "Network block storage"
  ],
  "block-apps": [
    "Transactional databases",
    "Small random writes",
    "Virtual disks"
  ],
  "local": [
    "Local filesystem",
    "Independent disks",
    "Data sharing"
  ],
  "conflict": [
    "Independent filesystem instances",
    "Stale metadata",
    "Data corruption"
  ],
  "server": [
    "NFS client / server",
    "Server-side filesystem",
    "Centralized block allocation"
  ],
  "shared": [
    "Shared file",
    "Read / write requests",
    "Client caching"
  ],
  "ownership": [
    "Filesystem ownership",
    "Block I/O",
    "File I/O"
  ],
  "k8s": [
    "Shared filesystem",
    "Multiple worker nodes",
    "ReadWriteMany (RWX)"
  ],
  "file-apps": [
    "Shared directories",
    "Concurrent access",
    "Synchronization"
  ],
  "growth": [
    "Scalability",
    "Metadata overhead",
    "Object access pattern"
  ],
  "interface": [
    "File path",
    "Object key",
    "HTTP API"
  ],
  "object": [
    "Object key",
    "Data",
    "Metadata"
  ],
  "bucket": [
    "Bucket",
    "Flat namespace",
    "Key prefixes"
  ],
  "api": [
    "PUT",
    "GET",
    "DELETE"
  ],
  "distributed": [
    "Data placement",
    "Replication",
    "Erasure coding"
  ],
  "object-apps": [
    "Independent objects",
    "Media and backups",
    "API access"
  ],
  "shop": [
    "Transactional database",
    "Shared documents",
    "Product media"
  ],
  "overview": [
    "Save a customer address",
    "Share a staff document",
    "Serve product photographs"
  ],
  "compare": [
    "Access interface",
    "Filesystem ownership",
    "Update granularity"
  ],
  "tech": [
    "Block: EBS / RBD",
    "File: EFS / CephFS",
    "Object: S3 / RGW"
  ],
  "quiz": [
    "Storage interfaces",
    "Workload requirements",
    "Access patterns"
  ],
  "update": [
    "Same edit",
    "Different write scope",
    "Same final data"
  ],
  "rule": [
    "Block address",
    "File path",
    "Object key"
  ]
};
function speakingCues(a){const k=keywords[ids[a.step]];if(!k)throw Error('Missing concept keywords: '+ids[a.step]);return k}

window.StorageLessons["storage-types"]={speakingCues,id:"storage-types",title:old.title,steps,sceneIds:ids,notes:scenes.map(s=>s[2].join(" ")),teaching,initial,render,controls,onAction};
})(window);
