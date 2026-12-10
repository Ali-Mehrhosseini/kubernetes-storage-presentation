(function focusStory(window){
"use strict";
const comparisonFrames=[
{box:[5,28,590,550],color:"#b7791f",tag:"01 · FILE STORAGE",title:"Read a named file",terms:["Mounted directory","File path","NFS"],code:"/shared/products/shirt.jpg",sub:"The application opens a file in a shared filesystem."},
{box:[25,239,550,308],color:"#b7791f",tag:"02 · THE PATH",title:"Follow the path",terms:["/shared","products","shirt.jpg"],code:"/shared/products/shirt.jpg",sub:"Directories locate the named file."},
{box:[605,28,590,550],color:"#16804a",tag:"03 · OBJECT STORAGE",title:"Request an object",terms:["HTTP API","GET","Bucket"],code:"GET /products/shirt.jpg",sub:"No native filesystem mount is required."},
{box:[625,239,550,308],color:"#16804a",tag:"04 · THE KEY",title:"Identify the object",terms:["Bucket","Object key","Data"],code:"products/shirt.jpg",sub:"The slash is part of the full key in a conventional S3 bucket."},
{box:[0,0,1200,610],color:"#326ce5",tag:"05 · COMPARE",title:"Same image. Different access.",terms:["File path","Object key","Access interface"],code:"",sub:"File storage follows a path; object storage requests a key."}
];
const objectFrames=[
{box:[0,0,900,570],color:"#16804a",tag:"01 · OBJECT OVERVIEW",title:"What is an object?",terms:["Key","Data","Metadata"],code:"",sub:"An object combines the actual data, a key that identifies it, and information that describes it.",focus:"all"},
{box:[150,-80,600,410],color:"#16804a",tag:"02 · KEY",title:"Identify the object",terms:["Unique key","Bucket"],code:"products/shirt.jpg",sub:"The key identifies this object inside its bucket. The application uses it to request the object.",focus:"key"},
{box:[12,180,440,360],color:"#326ce5",tag:"03 · DATA",title:"The actual content",terms:["Bytes","Image content"],code:"",sub:"Data is the actual content stored in the object. Here, it is the bytes of the shirt photograph.",focus:"data"},
{box:[420,180,470,360],color:"#16804a",tag:"04 · METADATA",title:"Describe the data",terms:["Content type","Size","Custom metadata"],code:"",sub:"Metadata tells us about the object. This image is a JPEG, has a size of 2 MB, and has the category clothing.",focus:"metadata"},
{box:[0,0,900,570],color:"#16804a",tag:"05 · RECAP",title:"Three parts, one object",terms:["Identify","Store","Describe"],code:"",sub:"The key identifies the object, the data contains its content, and metadata describes it.",focus:"all"}
];
const sharedFrames=[{"box":[0,0,1000,620],"color":"#b7791f","tag":"01 · SHARED FILE","title":"One file, two computers","terms":["NFS mount","Shared directory"],"code":"/shared/orders.txt","sub":"Both computers access the same file on the storage server, not separate copies."},{"box":[-10,0,550,450],"color":"#326ce5","tag":"02 · WRITE","title":"Computer 1 writes","terms":["File write","NFS request"],"code":"Milan → Turin","sub":"Computer 1 sends a write request to the NFS server. It does not choose disk blocks."},{"box":[190,290,620,330],"color":"#b7791f","tag":"03 · SERVER","title":"Update the shared file","terms":["Server-side filesystem","Shared data"],"code":"orders.txt = Turin","sub":"The server updates the one shared file. Its filesystem manages the underlying storage."},{"box":[460,0,550,490],"color":"#8053c6","tag":"04 · READ","title":"Computer 2 reads","terms":["File read","Read response"],"code":"Read orders.txt → Turin","sub":"Computer 2 requests the same file and receives the updated value, Turin, after the write completes."},{"box":[0,0,1000,620],"color":"#b7791f","tag":"05 · RECAP","title":"One shared source of data","terms":["Shared filesystem","Client caching","Synchronization"],"code":"","sub":"Both clients use the same server-side file. With appropriate cache validation and synchronization, clients can read the updated value."}];
const bucketFrames=[{"box":[0,0,1000,620],"color":"#16804a","tag":"01 · OVERVIEW","title":"A bucket holds objects","terms":[],"code":"","sub":"Think of a bucket as a named container. Our shop-storage bucket holds product photos, videos and backups.","focus":"all"},{"box":[65,6,605,190],"color":"#16804a","tag":"02 · BUCKET NAME","title":"Choose the bucket","terms":[],"code":"shop-storage","sub":"The bucket gives our collection a name. Amazon S3 is one example of a service that provides buckets.","focus":"name"},{"box":[125,204,372,179],"color":"#326ce5","tag":"03 · OBJECT","title":"Every object has a key","terms":[],"code":"products/shirt.jpg","sub":"This key identifies the 2 MB shirt photograph inside the bucket. Other objects have their own keys.","focus":"shirt"},{"box":[125,202,750,182],"color":"#16804a","tag":"04 · KEY PREFIX","title":"Group related objects","terms":[],"code":"products/","sub":"Both product photographs share the prefix products/. We can list objects with this prefix without creating a real directory.","focus":"prefix"},{"box":[118,202,764,365],"color":"#16804a","tag":"05 · FLAT NAMESPACE","title":"A slash is part of the key","terms":[],"code":"","sub":"In a general-purpose S3 bucket, these are four independent objects. The slashes in their keys look like folders, but do not create a traditional filesystem hierarchy.","focus":"keys"},{"box":[0,0,1000,620],"color":"#16804a","tag":"06 · RECAP","title":"One logical container","terms":[],"code":"","sub":"The bucket organizes access to objects by their keys. The service can store their data across many physical devices.","focus":"all"}];
const conflictFrames=[{"box":[0,0,1000,620],"color":"#b7791f","tag":"01 · OVERVIEW","title":"One disk, two filesystems","terms":[],"code":"","sub":"Both computers independently mount the same ordinary ext4 filesystem read-write. Each keeps its own allocation information.","focus":"all"},{"box":[10,8,650,460],"color":"#326ce5","tag":"02 · FIRST WRITE","title":"Computer 1 writes","terms":[],"code":"invoice.pdf → block 3","sub":"Computer 1 sees block 3 as free and writes invoice.pdf there.","focus":"first"},{"box":[260,325,380,270],"color":"#326ce5","tag":"03 · ALLOCATION","title":"Block 3 is occupied","terms":[],"code":"Block 3 = Invoice","sub":"Computer 1 has allocated block 3. Its local allocation information is updated.","focus":"disk"},{"box":[480,0,520,290],"color":"#8053c6","tag":"04 · STALE METADATA","title":"Computer 2 still sees free space","terms":[],"code":"Block 3: Free (stale)","sub":"Computer 2 may still believe block 3 is free because its filesystem cache is not coordinated with Computer 1.","focus":"second"},{"box":[330,15,670,515],"color":"#8053c6","tag":"05 · CONFLICT","title":"A second write targets block 3","terms":[],"code":"photo.jpg → block 3","sub":"Computer 2 can allocate the same block and overwrite the first file's data.","focus":"second"},{"box":[0,0,1000,620],"color":"#dc2626","tag":"06 · CONSEQUENCE","title":"Possible data corruption","terms":[],"code":"Block 3 = Photo","sub":"Both filesystems can believe they own block 3. The second write may overwrite data or corrupt filesystem metadata. A coordinated filesystem is needed.","focus":"all"}];
const ownershipFrames=[{"box":[0,0,1200,630],"color":"#326ce5","tag":"01 · OVERVIEW","title":"Same disks. Different interfaces.","terms":[],"code":"","sub":"Both systems can use SSDs underneath. The important difference is which machine manages the filesystem and what is sent across the network.","focus":"all"},{"box":[15,0,570,285],"color":"#b7791f","tag":"02 · BLOCK STORAGE","title":"The client manages ext4","terms":[],"code":"orders.txt → block 3","sub":"With remote block storage, the client can create and mount its own ext4 filesystem. It maps file offsets to logical block addresses.","focus":"block-client"},{"box":[10,185,580,425],"color":"#326ce5","tag":"03 · BLOCK I/O","title":"Send a block address","terms":[],"code":"WRITE block 3 · Milan","sub":"The client sends a block write to the remote device. The device receives an address and bytes, not a filename.","focus":"block-path"},{"box":[615,0,570,400],"color":"#8053c6","tag":"04 · NFS CLIENT","title":"Send a file request","terms":[],"code":"WRITE /shared/orders.txt","sub":"With NFS, the application opens a named file. The NFS client sends a file operation instead of choosing a backing disk address.","focus":"file-client"},{"box":[615,325,570,285],"color":"#b7791f","tag":"05 · NFS SERVER","title":"The server manages ext4","terms":[],"code":"Server allocates block 3","sub":"The NFS server uses its own backing filesystem to map the file operation to blocks. The client does not format or manage that shared disk.","focus":"file-server"},{"box":[0,0,1200,630],"color":"#326ce5","tag":"06 · RECAP","title":"Where does the filesystem live?","terms":[],"code":"","sub":"Remote block storage: the client manages block allocation. NFS: the server manages it. The network carries block I/O on one side and file I/O on the other.","focus":"all"}];
const introFrames=[{"box":[0,0,1000,620],"color":"#16804a","tag":"01 · THE IDEA","title":"Store an image, retrieve it later","terms":[],"code":"","sub":"Our shop's NFS server works, but product photos are independent items. We can use a service designed to upload and retrieve each named image without mounting a directory.","focus":"all"},{"box":[0,95,680,470],"color":"#326ce5","tag":"02 · THE INTERFACE","title":"Talk to a storage service","terms":[],"code":"HTTPS · API","sub":"An API is a set of operations the service understands. HTTPS carries requests and responses over the network. The application sends a request instead of mounting a disk.","focus":"api"},{"box":[235,110,760,415],"color":"#16804a","tag":"03 · UPLOAD","title":"PUT — save the image","terms":[],"code":"PUT /products/shirt.jpg","sub":"PUT sends the image bytes and an object key (its name). A bucket is a named collection of objects. The service stores the object in that collection.","focus":"put"},{"box":[250,120,745,425],"color":"#8053c6","tag":"04 · DOWNLOAD REQUEST","title":"GET — ask for the image","terms":[],"code":"GET /products/shirt.jpg","sub":"When a customer opens the product page, the application requests the same object by its key. It does not need to know where the physical disks are.","focus":"get"},{"box":[0,130,770,465],"color":"#16804a","tag":"05 · RESPONSE","title":"The service returns the data","terms":[],"code":"200 OK · image bytes","sub":"The service returns the stored bytes. The application can now display the photograph to the customer.","focus":"response"},{"box":[0,0,1000,620],"color":"#16804a","tag":"06 · MAIN CHARACTERISTICS","title":"Objects, keys and API requests","terms":[],"code":"","sub":"Object storage stores named objects in buckets, usually with metadata. Applications upload and retrieve them through an API without a native filesystem mount. The service manages placement and storage capacity.","focus":"all"}];
const apiFrames=[{"box":[0,0,1100,620],"color":"#16804a","tag":"01 · OVERVIEW","title":"Three objects, one bucket","terms":[],"code":"","sub":"The bucket already contains shirt.jpg and shoe.jpg. The watch photograph has not been uploaded yet."},{"box":[240,35,620,530],"color":"#326ce5","tag":"02 · GET","title":"What if the object is missing?","terms":[],"code":"GET /watch.jpg → 404","sub":"The application requests watch.jpg. Because the key does not exist, the service returns a Not Found response."},{"box":[265,80,570,490],"color":"#16804a","tag":"03 · PUT","title":"Upload the watch photograph","terms":[],"code":"PUT /watch.jpg → 200","sub":"The application sends the key and image bytes. The watch appears in the bucket when the upload arrives."},{"box":[240,15,620,530],"color":"#8053c6","tag":"04 · GET","title":"Retrieve the stored photograph","terms":[],"code":"GET /watch.jpg → 200","sub":"Now the key exists. The service sends the image bytes back, and the application can display the watch."},{"box":[265,80,570,490],"color":"#dc2626","tag":"05 · DELETE","title":"Remove the object","terms":[],"code":"DELETE /watch.jpg → 204","sub":"The application asks the service to delete the object. The watch disappears from the bucket after the request arrives."},{"box":[0,0,1100,620],"color":"#16804a","tag":"06 · RECAP","title":"Operations on independent objects","terms":[],"code":"","sub":"PUT stores data, GET retrieves it, and DELETE removes it from the current view. The shirt and shoe remain unchanged."}];
const blockIntroFrames=[{"box":[0,0,1000,620],"color":"#326ce5","tag":"01 · THE PROBLEM","title":"Save a customer's city","terms":[],"code":"","sub":"A customer changes their delivery city from Milan to Turin. We need to save that change so it is still there later, even after the application restarts.","focus":"all"},{"box":[50,10,880,250],"color":"#326ce5","tag":"02 · THE INTERFACE","title":"A disk with numbered locations","terms":[],"code":"Customer profile → block 3","sub":"A block device is a disk-like interface with numbered locations. The filesystem finds the location for the file data. We will learn both layers step by step.","focus":"all"},{"box":[275,190,690,415],"color":"#326ce5","tag":"03 · DATA FLOW","title":"Write the block containing Turin","terms":[],"code":"WRITE block 3 · Turin","sub":"In our simplified example, the city is stored in block 3. The operating system writes the whole affected logical block with the new city. Other blocks stay unchanged.","focus":"all"},{"box":[0,620,340,270],"color":"#16804a","tag":"04 · ADVANTAGES","title":"Why databases often use block storage","terms":[],"code":"","sub":"SSD-backed block volumes can provide low latency and high random I/O performance. A local SSD avoids a network hop; remote block volumes still have network and storage overhead.","focus":"all"},{"box":[330,620,340,270],"color":"#b7791f","tag":"05 · TRADE-OFFS","title":"What the client must manage","terms":[],"code":"","sub":"The client normally manages its own filesystem. Sharing the same disk between independent computers needs special coordination; we will see why in the file-storage chapter.","focus":"all"},{"box":[660,620,340,270],"color":"#326ce5","tag":"06 · WHEN TO USE IT","title":"Choose it for frequent small updates","terms":[],"code":"","sub":"Transactional databases and virtual machine disks often need fast random reads and writes. Examples include an SSD, Amazon EBS and Ceph RBD.","focus":"all"},{"box":[0,0,1000,620],"color":"#326ce5","tag":"07 · RECAP","title":"Block storage: update by address","terms":[],"code":"","sub":"The application knows the city; the block device knows only the address and bytes. Now start with an empty SSD and learn how to read and write its blocks.","focus":"all"}];
const fileIntroFrames=[{"box":[0,0,1000,620],"color":"#b7791f","tag":"01 · THE PROBLEM","title":"Two people need the same document","terms":[],"code":"","sub":"Imagine two employees need to open the same invoice from different computers. Separate local copies are difficult to keep synchronized.","focus":"all"},{"box":[20,12,960,250],"color":"#b7791f","tag":"02 · THE INTERFACE","title":"Mount a shared directory","terms":[],"code":"/shared/invoice.pdf","sub":"Mount means making remote files accessible at a local directory such as /shared. NFS (Network File System) is a protocol for accessing files on a server.","focus":"all"},{"box":[175,155,650,450],"color":"#8053c6","tag":"03 · DATA FLOW","title":"Both clients request the same file","terms":[],"code":"","sub":"The NFS server handles file requests and manages its backing filesystem. Each client can read the shared invoice, subject to permissions and cache behavior.","focus":"all"},{"box":[0,620,340,270],"color":"#16804a","tag":"04 · ADVANTAGES","title":"Why shared files are useful","terms":[],"code":"","sub":"Multiple machines can access the same directory and use existing filesystem APIs. Central file management and access permissions simplify shared workloads.","focus":"all"},{"box":[330,620,340,270],"color":"#b7791f","tag":"05 · TRADE-OFFS","title":"What sharing costs","terms":[],"code":"","sub":"Network round trips, metadata operations and coordination can affect latency. Concurrent edits may need locking or application coordination; a shared filesystem does not resolve every write conflict.","focus":"all"},{"box":[660,620,340,270],"color":"#b7791f","tag":"06 · WHEN TO USE IT","title":"Choose it for shared files","terms":[],"code":"","sub":"Team documents, shared application directories and home directories often benefit from file storage. Examples include NFS, Amazon EFS and CephFS.","focus":"all"},{"box":[0,0,1000,620],"color":"#b7791f","tag":"07 · RECAP","title":"File storage: shared names","terms":[],"code":"","sub":"We know the goal: one shared file. Before examining NFS in detail, see why separate local disks and independently sharing one ext4 disk do not solve the same problem.","focus":"all"}];
introFrames.splice(5,1,...[{"box":[0,620,340,270],"color":"#16804a","tag":"06 · ADVANTAGES","title":"Why object storage scales well","terms":[],"code":"","sub":"Independent objects, metadata and API access suit large collections of media and backups. The service manages placement and can scale storage without the client managing disks.","focus":"all"},{"box":[330,620,340,270],"color":"#b7791f","tag":"07 · TRADE-OFFS","title":"Why not use it as an ordinary disk?","terms":[],"code":"","sub":"Standard S3 PUT replaces an object rather than updating a few bytes in place. HTTP requests have overhead, and the native interface is not a POSIX filesystem. Some services offer specialized low-latency or partial-update features.","focus":"all"},{"box":[660,620,340,270],"color":"#16804a","tag":"08 · WHEN TO USE IT","title":"Choose it for independent content","terms":[],"code":"","sub":"Product images, videos, backups and data lakes suit object access. Examples include Amazon S3, MinIO and Ceph RGW.","focus":"all"},{"box":[0,0,1000,620],"color":"#16804a","tag":"09 · RECAP","title":"Objects, keys and API requests","terms":[],"code":"","sub":"Objects have keys and metadata, and are retrieved through an API. Next, examine one object, then its bucket, before practicing the API operations.","focus":"all"}]);
const placementFrames=[{"box":[0,0,1000,620],"color":"#16804a","tag":"01 · THE BIG PICTURE","title":"One object, many storage nodes","terms":[],"code":"","sub":"Our online shop wants to save one photograph. The application talks to the object storage service; it does not select a physical disk."},{"box":[5,0,990,235],"color":"#326ce5","tag":"02 · UPLOAD","title":"Send the image by its key","terms":[],"code":"PUT /products/shirt.jpg","sub":"The application sends the key and image bytes to the service. It does not need to know where the storage nodes are."},{"box":[0,140,1000,470],"color":"#16804a","tag":"03 · REPLICATION","title":"The service creates copies","terms":[],"code":"","sub":"In this example, the service chooses three storage nodes and saves a complete copy on each. This is called replication."},{"box":[0,0,1000,620],"color":"#8053c6","tag":"04 · NODE FAILURE","title":"Another copy can serve the read","terms":[],"code":"GET /products/shirt.jpg","sub":"If node 1 becomes unavailable, the service can retrieve the image from node 2, provided the service and a readable copy remain available."},{"box":[0,0,1000,620],"color":"#16804a","tag":"05 · RECAP","title":"The application still sees one object","terms":[],"code":"","sub":"The service manages physical placement and protection. Replication stores complete copies; erasure coding is another option that stores data and recovery fragments instead."}];
const k8sFrames=[{"box":[0,0,1000,620],"color":"#b7791f","tag":"01 · THE PROBLEM","title":"Three Pods need one invoice","terms":[],"code":"","sub":"Our online shop runs three applications on different Kubernetes worker nodes. Each Pod is a running application environment. The billing Pod creates an invoice; the other two need to read it."},{"box":[0,0,740,620],"color":"#326ce5","tag":"02 · SAVE","title":"Pod 1 creates the invoice","terms":[],"code":"WRITE /shared/invoice.pdf","sub":"The billing Pod writes the invoice to its mounted directory. NFS sends the file data to the storage server, which saves it in one shared directory."},{"box":[210,285,580,315],"color":"#b7791f","tag":"03 · SHARED STORAGE","title":"One file lives on the server","terms":[],"code":"/shared/invoice.pdf","sub":"There is only one shared invoice in this example. The server manages the backing filesystem. Each Pod sees the same mounted directory, not its own independent disk copy."},{"box":[210,0,580,620],"color":"#8053c6","tag":"04 · READ","title":"Pod 2 opens the invoice","terms":[],"code":"READ /shared/invoice.pdf","sub":"The accounting Pod sends a read request to the server. After the write has completed, the server returns the invoice bytes."},{"box":[260,0,740,620],"color":"#16804a","tag":"05 · SHARE","title":"Pod 3 reads the same invoice","terms":[],"code":"READ /shared/invoice.pdf","sub":"The support Pod can access the same file from another worker, subject to permissions and cache behavior. It does not need to ask Pod 1 for a copy."},{"box":[0,0,1000,620],"color":"#b7791f","tag":"06 · RECAP","title":"ReadWriteMany (RWX)","terms":[],"code":"","sub":"A compatible Kubernetes volume with ReadWriteMany access can be mounted read-write by multiple nodes. NFS is one way to provide this. RWX does not automatically make simultaneous edits to the same file safe."}];
const stackFrames=[{"box":[0,0,1000,620],"color":"#326ce5","tag":"01 · OVERVIEW","title":"One computer saves three files","terms":[],"code":"","sub":"Imagine saving a profile, an invoice and a product photograph. Your application sees three named files, but the SSD stores numbered logical blocks."},{"box":[20,20,960,325],"color":"#326ce5","tag":"02 · FILE I/O","title":"Applications work with files","terms":[],"code":"open(profile.txt) → write(bytes)","sub":"File I/O means reading or writing a file. The application opens a path, then works with a file handle and byte positions. It does not choose disk block numbers."},{"box":[15,180,970,250],"color":"#b7791f","tag":"03 · FILESYSTEM","title":"The filesystem finds the blocks","terms":[],"code":"profile.txt → blocks 1, 2","sub":"ext4 maintains metadata that maps file offsets to logical blocks. Here the profile uses 1 and 2, the invoice 4 and 5, and the photo 7, 8 and 9."},{"box":[10,240,980,380],"color":"#8053c6","tag":"04 · BLOCK I/O","title":"The device receives block addresses","terms":[],"code":"WRITE block 1 · bytes","sub":"Block I/O means reading or writing numbered logical blocks. Follow the three colors as data reaches its assigned locations. The device does not need the filenames."},{"box":[0,0,1000,620],"color":"#16804a","tag":"05 · RECAP","title":"Files above, blocks below","terms":[],"code":"","sub":"File I/O is how applications access file data. Block I/O is how the filesystem and block layer access the disk. Both occur when saving files on a block device. Actual writes can include metadata and caching."}];
const mountFrames=[{"box":[0,0,1000,620],"color":"#326ce5","tag":"01 · START","title":"A new disk and a computer","terms":[],"code":"","sub":"We want to save profile.txt on a new, empty hard disk. At first the disk is disconnected."},{"box":[0,0,1000,620],"color":"#326ce5","tag":"02 · CONNECT","title":"The OS detects a block device","terms":[],"code":"/dev/sdb","sub":"Connect the disk. Linux can now address its blocks. But the new disk has no filesystem, so it cannot yet store named files through normal file operations."},{"box":[0,35,570,510],"color":"#dc2626","tag":"03 · TRY TO SAVE","title":"Where should the file go?","terms":[],"code":"Save profile.txt → new disk","sub":"The disk is detected, but has no mounted filesystem. Saving a named file to this disk is not available yet. Raw block I/O is still possible."},{"box":[0,35,570,510],"color":"#b7791f","tag":"04 · CHOOSE","title":"Select a filesystem","terms":[],"code":"","sub":"A filesystem organizes files, directories and free space. ext4, XFS and Btrfs are examples on Linux. Choose one for this new disk."},{"box":[0,0,1000,620],"color":"#b7791f","tag":"05 · FORMAT","title":"Create the filesystem","terms":[],"code":"","sub":"Formatting initializes the filesystem structures and free-space metadata on the disk. It does not create profile.txt. Only format a new empty disk in this demonstration; formatting an existing disk can destroy data."},{"box":[0,0,1000,620],"color":"#16804a","tag":"06 · MOUNT","title":"Make the filesystem accessible","terms":[],"code":"Mount at /data","sub":"Linux attaches the filesystem to the directory /data in its directory tree. Mounting does not move or copy the disk contents. The mounted directory is now ready for file operations."},{"box":[0,0,1000,620],"color":"#16804a","tag":"07 · WRITE","title":"Save the first file","terms":[],"code":"/data/profile.txt","sub":"The application writes City: Turin to profile.txt. The filesystem allocates space and translates the file write into block I/O. The disk changes only after the illustrated data arrives."},{"box":[0,0,1000,620],"color":"#326ce5","tag":"08 · READ","title":"Open the file again","terms":[],"code":"Read /data/profile.txt","sub":"The operating system locates the file through the filesystem and returns its bytes to the application. Connect, format once, mount, then read and write files. An existing filesystem can be mounted without formatting."}];
const fileBasicsFrames=[{"box":[0,0,1000,620],"color":"#b7791f","tag":"01 · SAVE A FILE","title":"Save your university report","terms":[],"code":"","sub":"Imagine writing a report on your laptop. You name it Report.pdf and save it inside Documents → Work. File storage lets you organize your work into named files and folders."},{"box":[65,40,870,510],"color":"#326ce5","tag":"02 · OPEN A FILE","title":"Open the folders to find it","terms":[],"code":"/Documents/Work/Report.pdf","sub":"Tomorrow, you open Documents, then Work, then Report.pdf. The full path tells the filesystem which file you want. / is the root, the starting point of an absolute path."},{"box":[65,40,870,510],"color":"#b7791f","tag":"03 · FILE DETAILS","title":"The report and its details","terms":[],"code":"","sub":"The report contains your actual work. The filesystem also keeps details such as size, owner and permissions. These details are called metadata."},{"box":[0,650,1000,565],"color":"#b7791f","tag":"04 · SAME INTERFACE","title":"The same folders, different storage","terms":[],"code":"","sub":"You can use files on your laptop, on a shared server or across a storage cluster. NFS and SMB are only two ways to access files over a network."},{"box":[0,650,505,280],"color":"#326ce5","tag":"05 · LOCAL","title":"Files on your own computer","terms":[],"code":"ext4 · XFS · APFS · NTFS","sub":"A local filesystem manages the attached disk without a network protocol. Linux also uses ZFS; exFAT is useful for removable drives. This is the filesystem layer above the block device we studied earlier."},{"box":[495,650,505,280],"color":"#b7791f","tag":"06 · NETWORK","title":"Share files across computers","terms":[],"code":"NFS · SMB","sub":"Multiple authorized clients access a server's shared directory. NFS and SMB carry file operations over a network. Locks can help coordinate edits, but applications must use them correctly. Managed examples: EFS, Azure Files and Filestore."},{"box":[0,935,505,280],"color":"#16804a","tag":"07 · DISTRIBUTED","title":"A file tree across many servers","terms":[],"code":"CephFS · Lustre","sub":"Distributed filesystems spread storage across nodes and coordinate metadata. Clients still use files and directories. CephFS, Lustre, GlusterFS and IBM Storage Scale are examples. Parallelism and scale depend on the design."},{"box":[495,935,505,280],"color":"#8053c6","tag":"08 · REMOTE & SYNC","title":"Other ways to access files","terms":[],"code":"WebDAV · SFTP · SSHFS","sub":"WebDAV can use HTTPS; SFTP and SSHFS use SSH. Cloud sync tools (Drive, Dropbox, OneDrive) present file trees through service APIs and synchronization. Their consistency and locking can differ. AFP is a legacy Mac protocol."},{"box":[0,1250,1000,450],"color":"#b7791f","tag":"09 · WHEN TO USE IT","title":"Choose file access for collaboration","terms":[],"code":"","sub":"Shared documents, home directories and media collaboration benefit from familiar paths and permissions. Network latency, metadata operations and coordination can add overhead. File systems can scale very far; object access may suit huge independent media collections. Next, see NFS in action."}];
const stories={interface:comparisonFrames,object:objectFrames,shared:sharedFrames,bucket:bucketFrames,conflict:conflictFrames,ownership:ownershipFrames,"object-intro":introFrames,api:apiFrames,"block-intro":blockIntroFrames,"file-intro":fileIntroFrames,distributed:placementFrames,k8s:k8sFrames,stack:stackFrames,"format-mount":mountFrames,"file-basics":fileBasicsFrames};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const rect=(x,y,w,h,stroke,fill,r=12)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2.5"/>`;
const t=(x,y,s,size=24,color="var(--ink)",weight=650,anchor="middle")=>`<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${color}" font-size="${size}" font-weight="${weight}">${esc(s)}</text>`;
const folder=(x,y,c)=>`<path d="M${x} ${y+12}V${y}h34l13 12h62v65h-109z" fill="#f3d9a1" stroke="${c}" stroke-width="2.5" stroke-linejoin="round"/>`;
const shirt=(x,y,z)=>`<svg x="${x}" y="${y}" width="${z}" height="${z}" viewBox="0 0 64 64"><path d="M21 7L7 15L2 30L15 36L20 27V59H44V27L49 36L62 30L57 15L43 7Q32 24 21 7Z" fill="#60a5fa" stroke="#326ce5" stroke-width="1.5"/></svg>`;
function create(host,id,stage="interface"){
 const frames=stories[stage];if(!frames)throw Error("Unknown focus story: "+stage);
 const g="#16804a",o="#b7791f",b="#326ce5",sf="var(--surface)",ink="var(--ink)";
 const wire=(d,c,k)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" marker-end="url(#${id}-${k})"/>`;
 const marker=(c,k)=>`<marker id="${id}-${k}" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="10" markerHeight="10" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5 0 10Z" fill="${c}"/></marker>`;
 const pulse=(d,c)=>`<g class="focus-packet"><circle r="8" fill="#fff" stroke="${c}" stroke-width="3"/><circle r="3" fill="${c}"/><animateMotion path="${d}" dur="1.8s" repeatCount="indefinite" calcMode="linear"/></g>`;
 const panel=(x,c,title)=>rect(x,56,560,510,c,`color-mix(in srgb,${c} 9%,var(--surface))`,22)+t(x+280,94,title,30,c,750);
 const app=(x)=>rect(x+72,115,416,75,b,"#dbe7fb")+t(x+280,146,"Online shop",26,"#173b92",750)+t(x+280,172,"Customer requests shirt.jpg",18,"#334155",550);
 let file=panel(20,o,"File storage")+app(20)+wire("M300 190V242",o,"file")+t(325,223,"NFS",21,o,700,"start")+pulse("M300 192V238",o);
 file+=rect(40,249,520,289,o,sf)+t(300,280,"Shared filesystem",26,o,750);
 file+=folder(67,308,o)+folder(245,308,o)+shirt(447,302,78)+wire("M184 345H236",o,"file")+wire("M362 345H438",o,"file")+t(121,405,"/shared",22,ink,700)+t(299,405,"products",22,ink,700)+t(486,405,"shirt.jpg",22,ink,700);
 file+=rect(57,439,486,74,o,"#fff4dc",9)+t(300,465,"File path",18,"#92400e",650)+t(300,494,"/shared/products/shirt.jpg",23,"#78350f",750);
 let object=panel(620,g,"Object storage")+app(620)+wire("M900 190V242",g,"object")+t(925,223,"HTTP API",21,g,700,"start")+pulse("M900 192V238",g);
 object+=rect(640,249,520,289,g,sf)+t(900,280,"Bucket: shop-storage",26,g,750);
 object+=rect(664,302,152,119,g,"#e2f5e9",9)+shirt(706,310,68)+t(740,402,"Data",20,"#166534",700);
 object+=rect(833,302,303,119,g,"#e2f5e9",9)+t(852,332,"Metadata",21,"#166534",750,"start")+t(852,365,"Content-Type: image/jpeg",18,"#334155",550,"start")+t(852,395,"Size: 2 MB",18,"#334155",550,"start");
 object+=rect(657,439,486,74,g,"#e2f5e9",9)+t(900,465,"Object key",18,"#166534",650)+t(900,494,"products/shirt.jpg",24,"#166534",750);
 let world='<g data-focus-file>'+file+'</g><g data-focus-object>'+object+'</g>';
 if(stage==="object"){
  const panel=rect(22,18,856,534,g,"color-mix(in srgb,#16804a 20%,var(--surface))",18)+t(450,54,"Object",30,ink,750);
  const key=rect(175,76,550,100,g,sf)+t(450,111,"Key",25,g,750)+t(450,148,"products/shirt.jpg",32,ink,700);
  const data=rect(48,205,365,320,g,sf)+t(230.5,248,"Data",31,g,750)+shirt(108,271,245);
  const meta=rect(437,205,415,320,g,sf)+t(644.5,248,"Metadata",31,g,750)+t(460,302,"Content-Type: image/jpeg",24,ink,650,"start")+t(460,370,"Size: 2 MB",26,ink,650,"start")+t(460,438,"Category: clothing",26,ink,650,"start");
  world=panel+[['key',key],['data',data],['metadata',meta]].map(([k,v])=>'<g data-object-part="'+k+'">'+v+'</g>').join('');
 }

 if(stage==="shared"){
  const p="#8053c6",muted="var(--muted)";
  const client=(x,c,i)=>rect(x,26,390,147,c,`color-mix(in srgb,${c} 12%,var(--surface))`,14)+rect(x+18,51,82,60,"#64748b","#26364a",6)+rect(x+25,58,68,46,"#64748b","#eaf2ff",3)+`<path d="M${x+59} 111v10m-21 0h42" stroke="#64748b" stroke-width="4" fill="none" stroke-linecap="round"/>`+t(x+119,65,"Computer "+(i+1),28,ink,750,"start")+t(x+119,96,"NFS client",22,c,650,"start")+t(x+195,153,"/shared/orders.txt",22,ink,650);
  const rack=(y)=>rect(272,y,456,27,"#64748b","#334155",4)+[0,1,2].map(i=>rect(286+i*39,y+6,30,15,"#94a3b8","#64748b",2)).join("")+`<circle cx="702" cy="${y+13.5}" r="4" fill="#86efac"/>`;
  const server=rect(250,308,500,288,"#64748b",sf,15)+rect(250,308,500,64,"#64748b","#26364a",13)+t(500,348,"NFS storage server",29,"#fff",750)+rack(382)+rack(416)+rect(272,454,456,119,o,"#fff4dc",10)+t(500,481,"/shared  ·  orders.txt",25,"#92400e",700)+rect(351,495,298,58,o,"#fff",7)+`<text x="500" y="533" data-shared-value text-anchor="middle" fill="#92400e" font-size="32" font-weight="750">Milan</text>`;
  const routes=[{name:"write",d:"M195 180V513H345",c:b,from:.12,to:.42},{name:"read",d:"M945 180V250H812V481H734",c:p,from:.52,to:.64},{name:"return",d:"M734 535H852V260H965V180",c:g,from:.64,to:.75}];
  const routing=routes.map(({name,d,c})=>`<g data-shared-route="${name}" opacity=".18">${wire(d,c,name==="write"?"write":name==="read"?"read":"object")}<g data-shared-packet="${name}" opacity="0"><circle r="13" fill="${c}" opacity=".18"/><circle r="8" fill="#fff" stroke="${c}" stroke-width="3"/><circle r="3" fill="${c}"/></g></g>`).join("");
  world=client(25,b,0)+client(585,p,1)+server+routing+
    `<g data-shared-write-label opacity="0">${t(174,227,"WRITE",22,b,750,"end")}</g><g data-shared-read-label opacity="0">${t(794,286,"READ",21,p,750,"end")}</g><g data-shared-return-label opacity="0">${t(869,398,"Turin",21,g,750,"start")}</g>`+
    `<g data-shared-result opacity="0">${rect(604,183,320,43,g,"#e2f5e9",7)}${t(764,211,"Received: Turin",23,"#166534",750)}</g>`;
 }

 if(stage==="bucket"){
  const pale="#e8f4dc",edge="#527c20",dark="#31551b";
  // A stylized logical bucket, not a physical disk or physical placement diagram.
  const body=`<path d="M75 151Q500 105 925 151L868 540Q500 645 132 540Z" fill="${pale}" stroke="${edge}" stroke-width="3"/><ellipse cx="500" cy="151" rx="425" ry="43" fill="#cfe4a9" stroke="${edge}" stroke-width="3"/><path d="M75 151Q500 233 925 151" fill="none" stroke="${edge}" stroke-width="3"/><path d="M132 540Q500 645 868 540" fill="none" stroke="${edge}" stroke-width="3"/>`;
  const name=`<g data-bucket-name><image data-bucket-s3-icon href="../../icons/official/aws/s3.svg" x="94" y="12" width="100" height="100"/>`+t(217,51,"Amazon S3",27,ink,750,"start")+t(217,88,"shop-storage",32,g,750,"start")+"</g>";
  const picture=(i,x,y)=>{
   if(i===0)return shirt(x,y,66);
   const shapes=[
    '<path d="M6 17H24L34 34L56 40Q64 44 59 53H5Z" fill="#cbd5e1" stroke="#64748b" stroke-width="2"/><path d="M5 46H59M24 25L32 23M28 31L36 29" stroke="#64748b" stroke-width="2"/>',
    '<rect x="4" y="10" width="56" height="44" rx="6" fill="#dbe7fb" stroke="#326ce5" stroke-width="2.5"/><path d="M26 21L43 32 26 43Z" fill="#326ce5"/><path d="M11 17h8m-8 30h8m26-30h8m-8 30h8" stroke="#326ce5" stroke-width="2"/>',
    '<path d="M12 5H43L54 16V59H12Z" fill="#f3e8d5" stroke="#9a672b" stroke-width="2.5"/><path d="M43 5V16H54M30 7v38" fill="none" stroke="#9a672b" stroke-width="2"/><path d="M29 9h6m-10 6h6m-2 6h6m-10 6h6m-2 6h6m-10 6h6" stroke="#9a672b" stroke-width="2"/><rect x="26" y="43" width="9" height="11" rx="2" fill="#9a672b"/>'
   ];return `<svg x="${x}" y="${y}" width="66" height="66" viewBox="0 0 64 64">${shapes[i-1]}</svg>`;
  };
  const entries=[["products/","shirt.jpg","2 MB"],["products/","shoes.jpg","3 MB"],["videos/","demo.mp4","800 MB"],["backups/","db.zip","5 GB"]];
  const cards=entries.map(([prefix,suffix,size],i)=>{const x=143+(i%2)*371,y=216+Math.floor(i/2)*164;
   return `<g data-bucket-object="${i}" data-key="${prefix+suffix}" data-size="${size}">`+
    rect(x,y,343,144,edge,"#fff",12)+picture(i,x+15,y+16)+t(x+95,y+48,suffix,25,"#172538",750,"start")+t(x+95,y+77,size,21,"#475569",600,"start")+
    rect(x+12,y+96,319,37,"#d4e4cc","#f0f6ec",6)+`<text x="${x+24}" y="${y+121}" font-size="21" font-weight="650" fill="#31551b"><tspan data-bucket-prefix="${i}">${esc(prefix)}</tspan><tspan>${esc(suffix)}</tspan></text></g>`;
  }).join("");
  world=body+name+cards;
 }

 if(stage==="conflict"){
  const p="#8053c6",red="#dc2626",gray="#94a3b8";
  const client=(x,c,i)=>rect(x,26,440,174,c,`color-mix(in srgb,${c} 10%,var(--surface))`,14)+rect(x+18,47,78,59,"#64748b","#26364a",6)+rect(x+25,54,64,45,"#64748b","#eaf2ff",3)+`<path d="M${x+57} 106v10m-21 0h42" stroke="#64748b" stroke-width="4" fill="none" stroke-linecap="round"/>`+t(x+115,65,"Computer "+(i+1),28,ink,750,"start")+t(x+115,96,"Local ext4 instance",22,c,650,"start")+rect(x+19,123,402,57,c,sf,8)+`<text x="${x+220}" y="159" data-conflict-belief="${i}" text-anchor="middle" fill="${c}" font-size="24" font-weight="700">Block 3: Free</text>`;
  const device=rect(30,345,940,242,gray,"color-mix(in srgb,#94a3b8 12%,var(--surface))",15)+t(52,381,"Same shared block device",26,ink,750,"start");
  const cells=Array.from({length:8},(_,i)=>{const x=52+i*112;return `<g data-conflict-cell="${i}">`+rect(x,414,104,143,gray,sf,9)+`<text x="${x+52}" y="445" text-anchor="middle" fill="var(--muted)" font-size="19" font-weight="650">Block ${i}</text><text x="${x+52}" y="508" data-conflict-data="${i}" text-anchor="middle" fill="var(--ink)" font-size="25" font-weight="750">${i===3?"Free":"—"}</text></g>`}).join("");
  const routes=[["first","M250 206V270H420V408",b,"write"],["second","M750 206V300H460V408",p,"read"]];
  const routing=routes.map(([name,d,c,m])=>`<g data-conflict-route="${name}" opacity=".18">${wire(d,c,m)}<g data-conflict-motion="${name}" opacity="0"><circle r="13" fill="${c}" opacity=".2"/><circle r="8" fill="#fff" stroke="${c}" stroke-width="3"/><circle r="3" fill="${c}"/></g></g>`).join("");
  world=client(30,b,0)+client(530,p,1)+device+cells+routing+
    `<g data-conflict-first-label opacity="0">${t(262,251,"WRITE invoice.pdf",21,b,700,"start")}</g><g data-conflict-second-label opacity="0">${t(738,281,"WRITE photo.jpg",21,p,700,"end")}</g>`+
    `<g data-conflict-warning opacity="0">${rect(276,564,448,47,red,"#fee2e2",8)}${t(500,595,"Possible corruption",24,"#b91c1c",750)}</g>`;
 }

 if(stage==="ownership"){
  const p="#8053c6",gray="#94a3b8",dark="#26364a",muted="var(--muted)";
  const shell=(x,y,w,h,title)=>rect(x,y,w,h,gray,"color-mix(in srgb,#94a3b8 9%,var(--surface))",14)+t(x+18,y+28,title,21,muted,700,"start");
  const card=(x,y,w,h,c,label,sub="")=>rect(x,y,w,h,c,`color-mix(in srgb,${c} 13%,var(--surface))`,9)+t(x+w/2,y+(sub?25:h/2+8),label,24,ink,750)+(sub?t(x+w/2,y+49,sub,18,c,650):"");
  const monitor=(x,y)=>rect(x,y,48,35,dark,dark,5)+rect(x+5,y+5,38,25,"#64748b","#eaf2ff",2)+`<path d="M${x+24} ${y+35}v7m-13 0h26" fill="none" stroke="#64748b" stroke-width="3" stroke-linecap="round"/>`;
  const client=(x,isFile)=>shell(x+18,57,544,196,"Client computer")+monitor(x+36,94)+card(x+102,91,442,61,b,"Application","orders.txt")+card(x+36,169,508,66,isFile?p:o,isFile?"NFS client":"ext4 filesystem",isFile?"Mounted /shared":"Client-side block allocation");
  const rack=(x,y)=>rect(x,y,40,15,"#64748b",dark,3)+`<circle cx="${x+32}" cy="${y+7.5}" r="2.5" fill="#86efac"/>`;
  const server=(x,isFile)=>shell(x+18,348,544,242,isFile?"Storage server":"Remote storage system")+rack(x+502,360)+(isFile?card(x+36,390,508,73,o,"Server-side ext4","Maps file offsets to blocks"):t(x+36,414,"Remote block device",22,ink,750,"start"))+(isFile?t(x+36,491,"Backing disk",22,ink,700,"start"):t(x+36,445,"Logical addresses",19,muted,600,"start"));
  const cells=(x,isFile)=>Array.from({length:6},(_,i)=>{const xx=x+38+i*84,y=isFile?514:466;return `<g data-ownership-cell="${isFile?"file":"block"}-${i}">`+rect(xx,y,76,isFile?56:101,gray,sf,7)+`<text x="${xx+38}" y="${y+23}" text-anchor="middle" fill="${muted}" font-size="19" font-weight="650">${i}</text><text data-ownership-data x="${xx+38}" y="${y+(isFile?44:72)}" text-anchor="middle" fill="${ink}" font-size="${isFile?15:19}" font-weight="700">—</text></g>`}).join("");
  const part=(name,content)=>'<g data-ownership-part="'+name+'">'+content+'</g>';
  const routes=[["block-net","M328 254V342",b,"write"],["block-disk","M328 354V460",b,"write"],["file-net","M928 254V342",p,"read"],["file-fs","M928 354V384",p,"read"],["file-disk","M928 465V508",b,"write"]];
  const paths=routes.map(([name,d,c,m])=>`<g data-ownership-route="${name}" opacity=".28">${wire(d,c,m)}<g data-ownership-packet="${name}" opacity="0"><circle r="11" fill="${c}" opacity=".18"/><circle r="7" fill="#fff" stroke="${c}" stroke-width="2.5"/><circle r="2.5" fill="${c}"/></g></g>`).join("");
  world=t(290,35,"Remote block storage",30,b,750)+t(890,35,"NFS file storage",30,p,750)+
    part("block-client",client(0,false))+part("file-client",client(600,true))+
    part("block-path",server(0,false)+cells(0,false))+part("file-server",server(600,true)+cells(600,true))+
    paths+part("block-network",t(346,297,"Block I/O",22,b,750,"start")+t(346,321,"Address + bytes",18,b,600,"start"))+
    part("file-network",t(946,297,"File I/O",22,p,750,"start")+t(946,321,"File request",18,p,600,"start"));
 }

 if(stage==="object-intro"){
  const p="#8053c6",gray="#94a3b8",dark="#26364a";
  const shoe=(x,y)=>`<svg x="${x}" y="${y}" width="56" height="56" viewBox="0 0 64 64"><path d="M6 17H24L34 34L56 40Q64 44 59 53H5Z" fill="#cbd5e1" stroke="#64748b" stroke-width="2"/><path d="M5 46H59M24 25L32 23M28 31L36 29" stroke="#64748b" stroke-width="2"/></svg>`;
  const watch=(x,y)=>`<svg x="${x}" y="${y}" width="56" height="56" viewBox="0 0 64 64"><rect x="24" y="1" width="16" height="62" rx="5" fill="#94a3b8"/><circle cx="32" cy="32" r="20" fill="#f1f5f9" stroke="#475569" stroke-width="3"/><path d="M32 20V32L42 38" stroke="#475569" stroke-width="2" fill="none"/></svg>`;
  const app=rect(20,54,340,505,b,"#eaf2ff",16)+rect(20,54,340,62,b,dark,14)+t(190,93,"Online shop",29,"#fff",750)+
    [0,1,2].map(i=>`<circle cx="${39+i*13}" cy="69" r="3.5" fill="#94a3b8"/>`).join("")+
    rect(38,135,304,168,gray,"#fff",9)+shirt(56,158,115)+t(184,184,"Product photo",22,"#172538",750,"start")+t(184,214,"shirt.jpg",21,b,650,"start")+t(184,244,"2 MB",19,"#475569",600,"start")+
    rect(38,328,304,208,gray,"#fff",9)+t(190,360,"Customer page",24,"#172538",750)+
    `<g data-intro-placeholder>${rect(115,380,150,112,gray,"#f1f5f9",8)}${t(190,429,"Image",21,"#64748b",600)}${t(190,456,"not loaded",18,"#64748b",550)}</g><g data-intro-received opacity="0">${shirt(132,371,116)}${t(190,511,"Image displayed",23,g,750)}</g>`;
  const service=rect(640,54,340,505,g,"#e8f4dc",16)+rect(640,54,340,62,g,"#31551b",14)+t(810,92,"Object storage",28,"#fff",750)+
    `<image href="../../icons/official/aws/s3.svg" x="655" y="132" width="51" height="51"/>`+t(720,151,"Bucket",20,"#31551b",650,"start")+t(720,176,"shop-storage",22,"#31551b",750,"start")+
    rect(656,204,308,113,g,"#fff",9)+`<g data-intro-empty>${rect(668,217,58,58,gray,"#f1f5f9",6)}${t(697,255,"+",32,"#64748b",650)}${t(738,246,"Available key",21,"#475569",650,"start")}</g><g data-intro-stored opacity="0">${shirt(669,216,57)}${t(738,245,"shirt.jpg",24,g,750,"start")}${t(738,269,"Stored · 2 MB",18,g,650,"start")}</g>`+t(810,300,"products/shirt.jpg",20,"#172538",650)+
    rect(656,333,308,90,g,"#fff",9)+shoe(668,346)+t(738,372,"shoe.jpg",23,"#172538",750,"start")+t(738,398,"Stored object",18,"#475569",600,"start")+
    rect(656,439,308,90,g,"#fff",9)+watch(668,452)+t(738,478,"watch.jpg",23,"#172538",750,"start")+t(738,504,"Stored object",18,"#475569",600,"start");
  const routes=[["put","M366 244H634",g,"object"],["get","M366 356H634",p,"read"],["response","M634 470H366",g,"object"]];
  const routing=routes.map(([name,d,c,m])=>`<g data-intro-route="${name}" opacity=".22">${wire(d,c,m)}<g data-intro-packet="${name}" opacity="0"><circle r="13" fill="${c}" opacity=".2"/><circle r="8" fill="#fff" stroke="${c}" stroke-width="3"/><circle r="3" fill="${c}"/></g></g>`).join("");
  world=app+service+rect(398,132,204,60,b,"#fff",9)+t(500,156,"HTTPS API",24,b,750)+t(500,179,"Network",18,"#475569",600)+routing+
   `<g data-intro-label="put" opacity=".22">${t(500,225,"PUT + image bytes",21,g,750)}</g><g data-intro-label="get" opacity=".22">${t(500,337,"GET + object key",21,p,750)}</g><g data-intro-label="response" opacity=".22">${t(500,450,"200 OK + bytes",21,g,750)}</g>`;
 }

 if(stage==="api"){
  const p="#8053c6",red="#dc2626",gray="#94a3b8",dark="#26364a";
  const picture=(i,x,y,z)=>i===0?shirt(x,y,z):`<svg x="${x}" y="${y}" width="${z}" height="${z}" viewBox="0 0 64 64">${i===1?'<path d="M6 17H24L34 34L56 40Q64 44 59 53H5Z" fill="#cbd5e1" stroke="#64748b" stroke-width="2"/><path d="M5 46H59M24 25L32 23M28 31L36 29" stroke="#64748b" stroke-width="2"/>':'<rect x="24" y="1" width="16" height="62" rx="5" fill="#94a3b8"/><circle cx="32" cy="32" r="20" fill="#f1f5f9" stroke="#475569" stroke-width="3"/><path d="M32 20V32L42 38" stroke="#475569" stroke-width="2" fill="none"/>'}</svg>`;
  const app=rect(270,40,560,135,b,"#eaf2ff",13)+rect(270,40,560,46,b,dark,12)+t(550,71,"Online shop · Web application",25,"#fff",750)+
   `<g data-api-preview opacity="0">${picture(2,287,96,60)}</g><text data-api-status x="550" y="120" text-anchor="middle" fill="#172538" font-size="24" font-weight="750">Ready</text><text data-api-detail x="550" y="149" text-anchor="middle" fill="#475569" font-size="18" font-weight="600">Select an object by key</text>`;
  const bucket=rect(30,320,1040,270,g,"#e8f4dc",17)+t(57,355,"Object storage bucket",26,"#31551b",750,"start")+t(1044,355,"shop-storage",23,g,700,"end");
  const entries=[["shirt.jpg",0,55],["watch.jpg",2,397],["shoe.jpg",1,739]];
  const cards=entries.map(([key,i,x])=>`<g data-api-card="${key}" data-api-present="${i===2?"false":"true"}">`+rect(x,380,306,183,i===2?gray:g,"#fff",12)+`<g data-api-picture>${picture(i,x+111,390,84)}</g>`+t(x+153,499,key,26,"#172538",750)+`<text data-api-card-status x="${x+153}" y="536" text-anchor="middle" fill="${i===2?"#64748b":g}" font-size="22" font-weight="700">${i===2?"Not present":"Stored"}</text></g>`).join("");
  const route=(name,d,c,m)=>`<g data-api-route="${name}" opacity=".22">${wire(d,c,m)}${[0,1,2].map(i=>`<g data-api-packet="${i}" opacity="0"><circle r="12" fill="${c}" opacity=".19"/><circle r="7" fill="#fff" stroke="${c}" stroke-width="3"/><circle r="2.5" fill="${c}"/></g>`).join("")}</g>`;
  world=app+bucket+cards+route("request","M482 183V372",b,"write")+route("response","M618 372V183",g,"object")+
    `<text data-api-request x="460" y="240" text-anchor="end" font-size="21" font-weight="750" fill="${b}">HTTPS request</text><text data-api-response x="641" y="277" text-anchor="start" font-size="21" font-weight="750" fill="${g}">HTTP response</text>`;
 }

 // All three chapter introductions share the same workload-first decision strip.
 const chapterIntro=["block-intro","file-intro","object-intro"].includes(stage);
 const workloadRoute=(name,d,c,m)=>`<g data-workload-route="${name}" opacity=".28">${wire(d,c,m)}${[0,1,2].map(i=>`<g data-workload-packet="${i}" opacity="0"><circle r="11" fill="${c}" opacity=".18"/><circle r="7" fill="#fff" stroke="${c}" stroke-width="2.5"/><circle r="2.5" fill="${c}"/></g>`).join("")}</g>`;

 if(stage==="block-intro"){
  const gray="#94a3b8";
  const form=rect(82,68,335,150,b,"#eaf2ff",10)+t(99,95,"Customer address form",22,"#172538",750,"start")+
   rect(99,108,301,89,b,"#fff",7)+t(112,132,"City",17,"#475569",650,"start")+t(112,163,"Milan",23,"#64748b",650,"start")+
   t(203,163,"→",26,b,750)+t(224,163,"Turin",26,b,750,"start")+t(250,190,"Save address",17,b,650);
  world=rect(65,24,870,210,gray,"color-mix(in srgb,#94a3b8 10%,var(--surface))",15)+t(89,55,"Online shop · client computer",24,ink,750,"start")+
   form+rect(485,71,430,145,o,"#fff4dc",10)+t(700,121,"Operating system",26,"#92400e",750)+t(700,155,"Filesystem / block interface",21,"#92400e",650)+t(700,187,"Locate the affected block",20,"#92400e",600)+
   workloadRoute("app","M423 145H479",b,"write")+
   rect(65,380,870,208,gray,"color-mix(in srgb,#94a3b8 12%,var(--surface))",14)+t(89,413,"Block device",26,ink,750,"start")+t(910,413,"Local SSD or remote volume",19,"var(--muted)",600,"end")+
   Array.from({length:8},(_,i)=>{const x=85+i*105;return `<g data-workload-cell="${i}">`+rect(x,445,96,116,gray,sf,8)+t(x+48,474,"Block "+i,19,ink,650)+`<text x="${x+48}" y="529" data-workload-value text-anchor="middle" fill="${ink}" font-size="23" font-weight="750">${i===3?"Milan":"—"}</text></g>`}).join("")+
   workloadRoute("block","M700 240V270H448V439",b,"write")+t(470,312,"WRITE block 3",23,b,750,"start")+t(470,338,"City: Turin",21,b,650,"start");
 }
 if(stage==="file-intro"){
  const p="#8053c6",gray="#94a3b8",dark="#26364a";
  const client=(x,c,i)=>rect(x,24,420,154,c,`color-mix(in srgb,${c} 12%,var(--surface))`,12)+rect(x+17,48,75,56,dark,dark,5)+rect(x+23,54,63,44,gray,"#eaf2ff",3)+`<path d="M${x+54} 104v9m-19 0h38" stroke="#64748b" stroke-width="3" fill="none"/>`+t(x+110,61,"Employee "+(i+1),26,ink,750,"start")+t(x+110,91,"NFS client",21,c,650,"start")+t(x+210,145,"/shared/invoice.pdf",23,ink,650);
  const server=rect(230,318,540,269,gray,sf,14)+rect(230,318,540,51,dark,dark,12)+t(500,350,"NFS storage server",26,"#fff",750)+
   rect(250,385,500,174,o,"#fff4dc",10)+t(500,418,"Shared directory · /shared",24,"#92400e",750)+
   rect(273,435,454,103,o,"#fff",8)+`<path d="M297 449h42l16 16v53h-58zM339 449v16h16M308 480h34m-34 12h34m-34 12h24" fill="#f3d9a1" stroke="${o}" stroke-width="2.5" stroke-linejoin="round"/>`+t(395,478,"invoice.pdf",28,"#172538",750,"start")+t(395,509,"One shared file",21,"#92400e",650,"start");
  world=client(30,b,0)+client(550,p,1)+server+
   workloadRoute("file1","M200 184V253H380V312",b,"write")+workloadRoute("file2","M800 184V253H620V312",p,"read")+
   workloadRoute("file1-return","M345 312V280H150V184",g,"object")+workloadRoute("file2-return","M655 312V280H850V184",g,"object")+
   t(220,229,"READ",21,b,750,"start")+t(780,229,"READ",21,p,750,"end")+t(500,295,"File requests",21,o,700);
 }
 if(chapterIntro){
  const cards={
   "block-intro":[["Fast random I/O","Small addressed updates","speed"],["Client responsibility","Filesystem + safe sharing","lock"],["Typical workloads","Databases · VM disks","db"]],
   "file-intro":[["Shared access","One directory, many clients","share"],["Coordination overhead","Network · metadata · locks","lock"],["Typical workloads","Team files · shared apps","doc"]],
   "object-intro":[["Scale and flexibility","Independent named objects","scale"],["Different update model","API · no native POSIX","lock"],["Typical workloads","Media · backups · data lakes","media"]]
  }[stage];
  const glyph=(kind,x,y,c)=>{
   const defs={speed:'<path d="M4 35a28 28 0 0 1 56 0M32 35l17-18M10 28l5 3m17-18v6m17 9l5-3" stroke="currentColor" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="32" cy="35" r="5" fill="currentColor"/>',lock:'<rect x="11" y="26" width="42" height="31" rx="6" fill="none" stroke="currentColor" stroke-width="4"/><path d="M20 26V17a12 12 0 0 1 24 0v9m-12 11v9" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',db:'<path d="M8 15v35c0 15 48 15 48 0V15M8 32q24 17 48 0" fill="none" stroke="currentColor" stroke-width="3.5"/><ellipse cx="32" cy="15" rx="24" ry="10" fill="none" stroke="currentColor" stroke-width="3.5"/>',share:'<path d="M32 18v15M12 43V33h40v10" stroke="currentColor" stroke-width="4" fill="none"/><rect x="20" y="3" width="24" height="18" rx="4" fill="currentColor"/><rect x="1" y="42" width="22" height="18" rx="4" fill="currentColor"/><rect x="41" y="42" width="22" height="18" rx="4" fill="currentColor"/>',doc:'<path d="M12 3h26l14 14v44H12zM38 3v14h14M21 29h22m-22 11h22m-22 11h15" stroke="currentColor" fill="none" stroke-width="3.5" stroke-linejoin="round"/>',scale:'<path d="M7 56V7m0 49h50M17 45l13-14 10 5 17-22m-13 0h13v13" stroke="currentColor" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',media:'<rect x="4" y="8" width="56" height="48" rx="7" fill="none" stroke="currentColor" stroke-width="3.5"/><path d="M23 18l24 14-24 14z" fill="currentColor"/>'};
   return `<svg x="${x}" y="${y}" width="76" height="76" viewBox="0 0 64 64" style="color:${c}">${defs[kind]}</svg>`;
  };
  world+=cards.map(([label,sub,kind],i)=>{const x=12+i*333,c=i===0?g:i===1?o:stage==="block-intro"?b:stage==="file-intro"?o:g;return `<g data-workload-decision="${i}">`+rect(x,643,310,218,c,"color-mix(in srgb,"+c+" 10%,var(--surface))",15)+glyph(kind,x+117,658,c)+t(x+155,770,label,25,ink,750)+t(x+155,805,sub,19,c,650)+t(x+155,835,["Advantages","Trade-offs","Examples"][i],17,"var(--muted)",650)+"</g>"}).join("");
 }

 if(stage==="distributed"){
  const p="#8053c6",gray="#94a3b8",dark="#26364a";
  const client=rect(30,26,360,166,b,"#eaf2ff",14)+t(210,59,"Online shop",27,"#172538",750)+shirt(48,77,83)+t(151,102,"shirt.jpg",25,"#172538",750,"start")+t(151,132,"2 MB",21,"#475569",600,"start")+t(210,174,"One object key",19,b,650);
  const service=rect(510,26,460,166,g,"#e8f4dc",14)+t(740,59,"Object storage service",26,"#31551b",750)+
   rect(528,77,424,100,g,"#fff",9)+t(548,105,"Bucket: shop-storage",21,"#31551b",700,"start")+t(548,134,"products/shirt.jpg",24,"#172538",750,"start")+
   `<text x="548" y="160" data-placement-status text-anchor="start" fill="#16804a" font-size="18" font-weight="650">Ready to receive</text>`;
  const route=(name,d,c,m)=>`<g data-placement-route="${name}" opacity=".18">${wire(d,c,m)}<g data-placement-packet opacity="0"><rect x="-19" y="-19" width="38" height="38" rx="8" fill="#fff" stroke="${c}" stroke-width="2.5"/>${name==="get"?t(0,5,"GET",13,c,750):shirt(-14,-14,28)}</g></g>`;
  const nodes=[35,355,675].map((x,i)=>`<g data-placement-node="${i}" data-copy="false" data-online="true">`+
   rect(x,345,290,216,gray,"#f1f5f9",12)+rect(x,345,290,47,dark,dark,10)+t(x+145,376,"Storage node "+(i+1),23,"#fff",750)+
   rect(x+18,403,254,123,g,"#fff",9)+
   `<g data-placement-copy opacity=".12">${shirt(x+34,416,75)}${t(x+125,451,"shirt.jpg",22,"#172538",750,"start")}${t(x+125,482,"2 MB",19,"#475569",650,"start")}</g><text data-placement-node-status x="${x+145}" y="548" text-anchor="middle" fill="#64748b" font-size="19" font-weight="700">Empty</text>`+
   `<g data-placement-offline opacity="0">${rect(x+13,396,264,135,"#dc2626","#fff",9)}${t(x+145,452,"Unavailable",27,"#b91c1c",750)}${t(x+145,484,"Copy inaccessible",20,"#b91c1c",600)}</g></g>`).join("");
  world=client+service+
   route("upload","M396 110H504",b,"write")+route("get","M396 110H504",p,"read")+
   route("copy1","M570 198V246H180V339",g,"object")+
   route("copy2","M740 198V283H500V339",g,"object")+
   route("copy3","M910 198V246H820V339",g,"object")+
   route("read","M500 339V283H740V198",p,"read")+
   route("return","M504 153H396",g,"object")+
   nodes+
   `<text data-placement-method x="450" y="91" text-anchor="middle" fill="#326ce5" font-size="23" font-weight="750">PUT</text>`+
   `<text data-placement-return-label x="450" y="184" text-anchor="middle" fill="#16804a" font-size="18" font-weight="700" opacity="0">Image</text><text data-placement-label x="500" y="600" text-anchor="middle" fill="#16804a" font-size="22" font-weight="700">Service chooses placement</text>`;
 }

 if(stage==="k8s"){
  const p="#8053c6",gray="#94a3b8",dark="#26364a";
  const doc=(x,y,z,c)=>`<svg x="${x}" y="${y}" width="${z}" height="${z}" viewBox="0 0 48 48"><path d="M10 3h20l10 10v32H10z" fill="#fff" stroke="${c}" stroke-width="2.7" stroke-linejoin="round"/><path d="M30 3v10h10M16 21h18m-18 7h18m-18 7h13" stroke="${c}" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>`;
  const colors=[b,p,g],names=["Billing","Accounting","Support"];
  const nodes=[18,350,682].map((x,i)=>`<g data-k8s-worker="${i}">`+
   rect(x,16,300,184,gray,"#f1f5f9",12)+t(x+150,47,"Worker "+(i+1),22,"#334155",700)+
   rect(x+12,62,276,121,colors[i],sf,10)+
   `<path d="M${x+24} 92l17-10 17 10v19l-17 10-17-10zM${x+24} 92l17 10 17-10m-17 10v19" stroke="${colors[i]}" stroke-width="2.5" fill="none" stroke-linejoin="round"/>`+
   t(x+72,91,"Pod "+(i+1)+" · "+names[i],22,ink,750,"start")+t(x+72,120,"Mounted: /shared",19,colors[i],650,"start")+
   `<text data-k8s-client-status x="${x+150}" y="161" text-anchor="middle" fill="#64748b" font-size="18" font-weight="650">Ready</text></g>`).join("");
  const rack=(y)=>rect(238,y,524,27,"#64748b","#334155",4)+[0,1,2,3].map(i=>rect(252+i*43,y+6,32,15,"#94a3b8","#64748b",2)).join("")+`<circle cx="740" cy="${y+13.5}" r="5" fill="#86efac"/>`;
  const server=rect(218,337,564,262,gray,sf,14)+rect(218,337,564,49,dark,dark,11)+t(500,369,"NFS storage server",26,"#fff",750)+rack(397)+rack(431)+
   rect(238,473,524,107,o,"#fff4dc",10)+t(258,499,"Shared directory · /shared",21,"#92400e",700,"start")+
   `<g data-k8s-invoice opacity=".2">`+rect(256,510,488,55,o,"#fff",7)+doc(268,516,42,o)+t(322,543,"invoice.pdf",25,"#172538",750,"start")+`</g><text data-k8s-file-status x="726" y="543" text-anchor="end" fill="#64748b" font-size="18" font-weight="700">Not created</text>`;
  const route=(name,d,c,k,label)=>`<g data-k8s-route="${name}" opacity="0">${wire(d,c,k)}<g data-k8s-packet opacity="0">${rect(-45,-15,90,30,c,"#fff",6)}${t(0,5,label,14,c,750)}</g></g>`;
  world=nodes+
   [168,500,832].map((x,i)=>`<path d="M${x} 201V${245+i*10}H${350+i*150}V329" fill="none" stroke="#94a3b8" stroke-width="2.5" stroke-linecap="round" opacity=".45"/>`).join("")+
   route("write","M168 205V245H350V329",b,"write","Invoice")+
   route("read2","M500 205V329",p,"read","READ")+
   route("return2","M530 329V205",g,"object","Invoice")+
   route("read3","M832 205V265H650V329",p,"read","READ")+
   route("return3","M682 329V287H864V205",g,"object","Invoice")+
   server;
 }

 if(stage==="stack"){
  const p="#8053c6",gray="#94a3b8",dark="#26364a",colors=[b,o,g],names=["profile.txt","invoice.pdf","photo.jpg"],mapping=[[1,2],[4,5],[7,8,9]];
  const file=(x,i)=>rect(x,72,280,78,colors[i],sf,9)+`<path d="M${x+16} 87h23l11 11v35h-34zM${x+39} 87v11h11" fill="none" stroke="${colors[i]}" stroke-width="2.5" stroke-linejoin="round"/>`+t(x+158,105,names[i],25,ink,750)+t(x+158,133,["City: Turin","Order #1042","Product image"][i],18,colors[i],650);
  const routes=[];
  for(let i=0;i<3;i++){const x=175+i*325;routes.push(["file-"+i,`M${x} 155V220`,colors[i],"write",names[i],i]);mapping[i].forEach(n=>{const xx=54+n*74+34;routes.push(["block-"+n,`M${x} 343V${372+i*21}H${xx}V484`,colors[i],"object",String(n),i])})}
  const route=([name,d,c,k,label,i])=>`<g data-stack-route="${name}" data-stack-file="${i}" opacity=".16">${wire(d,c,k)}<g data-stack-packet opacity="0">${name.startsWith("file")?rect(-60,-14,120,28,c,"#fff",5)+t(0,5,label,14,c,750):rect(-18,-13,36,26,c,"#fff",5)+t(0,5,label,15,c,750)}</g></g>`;
  world=rect(12,10,976,600,gray,sf,15)+rect(12,10,976,44,dark,dark,12)+t(500,40,"One computer",25,"#fff",750)+[0,1,2].map(i=>file(35+i*325,i)).join("")+
   rect(35,226,930,111,o,"#fff4dc",10)+t(500,251,"ext4 filesystem",25,"#92400e",750)+
   [0,1,2].map(i=>t(175+i*325,285,names[i],20,colors[i],750)+t(175+i*325,312,"Blocks "+mapping[i].join(", "),19,"#92400e",650)).join("")+
   rect(35,453,930,144,gray,"#f1f5f9",10)+t(500,593,"SSD · /dev/sdb",18,"#334155",700)+
   Array.from({length:12},(_,n)=>{const x=54+n*74,i=mapping.findIndex(a=>a.includes(n));return `<g data-stack-block="${n}" data-stack-owner="${i}" data-stored="false">`+rect(x,490,68,82,gray,"#fff",6)+t(x+34,515,String(n),20,"#334155",650)+`<text data-stack-value x="${x+34}" y="551" text-anchor="middle" fill="#64748b" font-size="15" font-weight="700">—</text></g>`}).join("")+
   routes.map(route).join("")+t(48,198,"FILE I/O",18,b,750,"start")+t(48,440,"BLOCK I/O",18,p,750,"start");
 }

 if(stage==="format-mount"){
  const gray="#94a3b8",dark="#26364a",red="#dc2626";
  const fileIcon=(x,y)=>`<path d="M${x} ${y}h22l12 12v37h-34zM${x+22} ${y}v12h12m-27 12h20m-20 8h20" stroke="#326ce5" stroke-width="2.5" fill="#eaf2ff" stroke-linejoin="round"/>`;
  const text=(x,y,key,initial,size=20,color=ink)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${color}" font-size="${size}" font-weight="650" data-mount-${key}>${initial}</text>`;
  world=rect(22,35,470,506,gray,"#f1f5f9",20)+rect(35,49,444,444,dark,"#fff",12)+rect(35,49,444,49,dark,dark,10)+t(257,81,"Linux computer",27,"#fff",750)+
   rect(56,115,402,83,b,"#eaf2ff",9)+t(257,142,"New storage device",22,b,750)+text(257,174,"device","No disk connected",23,b)+
   rect(56,212,402,107,o,"#fff4dc",9)+t(257,240,"Filesystem",22,"#92400e",750)+text(257,273,"fs","Not available",25,"#92400e")+text(257,300,"mountpoint","Not mounted",18,"#92400e")+`<g data-mount-folder opacity="0"><path d="M75 279v-8h14l8 8h20v24H75z" fill="#dcfce7" stroke="#16804a" stroke-width="2.5"/><path d="M405 290h28" stroke="#16804a" stroke-width="3" stroke-linecap="round"/><circle cx="439" cy="290" r="6" fill="#16804a"/></g>`+
   rect(56,333,402,139,gray,"#f8fafc",9)+fileIcon(74,350)+t(125,370,"profile.txt",25,ink,750,"start")+t(125,399,"City: Turin",22,b,650,"start")+
   text(257,445,"app","Waiting for storage",21,"#64748b")+
   rect(198,541,118,30,gray,"#cbd5e1",5)+rect(139,572,236,16,gray,"#cbd5e1",6)+
   `<g data-mount-cable opacity="0"><path d="M492 408H640" fill="none" stroke="#475569" stroke-width="7" stroke-linecap="round"/><rect x="493" y="397" width="23" height="22" rx="4" fill="#334155"/><rect x="616" y="397" width="24" height="22" rx="4" fill="#334155"/></g>`+
   `<g data-mount-disk>`+rect(640,90,330,443,dark,"#e2e8f0",20)+rect(651,101,308,421,gray,"#f8fafc",14)+t(805,135,"Hard disk",28,ink,750)+
   `<circle cx="805" cy="219" r="63" fill="#dbe4ed" stroke="#64748b" stroke-width="3"/><circle cx="805" cy="219" r="15" fill="#64748b" stroke="#334155" stroke-width="3"/><path d="M907 244L858 235L813 193" stroke="#334155" stroke-width="9" stroke-linecap="round" fill="none"/><circle cx="907" cy="244" r="12" fill="#94a3b8" stroke="#334155" stroke-width="2"/>`+
   text(805,311,"diskstate","Disconnected",21,"#64748b")+
   Array.from({length:6},(_,i)=>{const x=665+i%3*96,y=337+Math.floor(i/3)*78;return `<g data-mount-block="${i}">`+rect(x,y,88,68,gray,"#fff",6)+t(x+44,y+22,String(i),17,"#475569",650)+`<text data-mount-cell x="${x+44}" y="${y+49}" text-anchor="middle" fill="#64748b" font-size="17" font-weight="750">—</text></g>`}).join("")+
   text(805,511,"diskfs","Raw blocks",18,"#64748b")+"</g>"+
   `<g data-mount-route="write" opacity="0">${wire("M493 408H634",g,"object")}<g data-mount-packet opacity="0">${rect(-52,-19,104,38,g,"#fff",7)}${t(0,7,"Turin",22,g,750)}</g></g><g data-mount-route="read" opacity="0">${wire("M634 408H493",b,"write")}<g data-mount-packet opacity="0">${rect(-52,-19,104,38,b,"#fff",7)}${t(0,7,"Turin",22,b,750)}</g></g>`+
   `<g data-mount-failed opacity="0">${rect(56,333,402,139,red,"#fef2f2",9)}${t(257,373,"Cannot save to this disk",24,red,750)}${t(257,407,"No mounted filesystem",22,red,650)}${t(257,443,"Choose a filesystem first",18,"#991b1b",600)}</g>`;
 }

 if(stage==="file-basics"){
  const gray="#94a3b8",dark="#26364a",p="#8053c6";
  const smallFolder=(x,y,c)=>`<path d="M${x} ${y+9}v-9h19l10 9h30v38h-59z" fill="#fff4dc" stroke="${c}" stroke-width="2.5" stroke-linejoin="round"/>`;
  const doc=(x,y,c)=>`<path d="M${x} ${y}h24l12 12v39h-36zM${x+24} ${y}v12h12m-27 12h18m-18 9h18" fill="#fff" stroke="${c}" stroke-width="2.3" stroke-linejoin="round"/>`;
  const group=(key,body)=>`<g data-fb-view="${key}" opacity="0">${body}</g>`;
  const bigFolder=(x,y,c)=>`<g transform="translate(${x} ${y})"><path d="M0 26V9Q0 3 8 3H47L64 22H132Q140 22 140 30V105Q140 113 132 113H8Q0 113 0 105Z" fill="#FDE7B8" stroke="${c}" stroke-width="3"/><path d="M0 33H140" stroke="${c}" stroke-width="2"/></g>`;
  const bigDoc=(x,y,c)=>`<g transform="translate(${x} ${y})"><path d="M0 0H63L89 26V120H0Z" fill="#fff" stroke="${c}" stroke-width="3" stroke-linejoin="round"/><path d="M63 0V26H89M17 51H72M17 71H72M17 91H56" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/></g>`;
  world=rect(55,30,890,490,dark,"#26364a",24)+rect(72,49,856,450,gray,"#fff",12)+rect(72,49,856,48,dark,"#26364a",10)+
   t(94,80,"My laptop",24,"#fff",750,"start")+
   [0,1,2].map(i=>`<circle cx="${887-i*21}" cy="73" r="5" fill="#94a3b8"/>`).join("")+
   `<path d="M55 520H945L990 566Q991 584 970 584H30Q9 584 10 566Z" fill="#cbd5e1" stroke="#64748b" stroke-width="2"/><path d="M400 535H600L626 558H374Z" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.5"/>`;
  world+=group("save",
   rect(95,119,330,350,gray,"#f8fafc",12)+t(260,151,"Your report",27,ink,750)+
   rect(118,169,284,206,gray,"#fff",8)+t(142,207,"University report",25,ink,750,"start")+
   [245,266,287,308].map((y,i)=>`<rect x="142" y="${y}" width="${[204,220,170,195][i]}" height="8" rx="4" fill="#CBD5E1"/>`).join("")+
   rect(130,390,260,55,b,"#dbe7fb",8)+t(260,425,"Save as Report.pdf",23,b,750)+
   rect(570,119,335,350,o,"#fffbeb",12)+t(737,153,"Documents / Work",25,"#92400e",750)+
   bigFolder(667,181,o)+
   `<g data-fb-saved opacity="0">`+rect(600,322,275,100,g,"#dcfce7",9)+doc(617,343,g)+t(671,363,"Report.pdf",24,"#166534",750,"start")+t(671,392,"Saved",20,g,650,"start")+"</g>"+
   wire("M439 294H552",b,"write")+
   `<g data-fb-packet opacity="0">`+rect(-39,-28,78,56,b,"#fff",7)+t(0,7,"PDF",22,b,750)+"</g>");
  world+=group("open",
   rect(95,119,810,63,b,"#eaf2ff",9)+t(116,142,"Current location",16,b,650,"start")+
   `<text x="116" y="168" data-fb-path font-size="24" font-weight="700" fill="#172538">/</text>`+
   rect(95,199,810,270,gray,"#f8fafc",12)+
   `<g data-fb-folder="root">`+bigFolder(430,240,o)+t(500,389,"Documents",32,ink,750)+"</g>"+
   `<g data-fb-folder="docs" opacity="0">`+bigFolder(430,240,o)+t(500,389,"Work",32,ink,750)+"</g>"+
   `<g data-fb-folder="work" opacity="0">`+bigDoc(455,227,b)+t(500,389,"Report.pdf",32,ink,750)+"</g>"+
   `<g data-fb-folder="report" opacity="0">`+bigDoc(455,227,g)+t(500,389,"Report.pdf",32,g,750)+t(500,423,"Opened successfully",22,g,650)+"</g>"+
   `<text data-fb-open-action x="500" y="449" text-anchor="middle" font-size="19" font-weight="650" fill="#475569">Open Documents</text>`);
  world+=group("details",
   rect(95,119,380,350,b,"#eaf2ff",12)+t(285,159,"File contents",27,b,750)+
   rect(125,179,320,235,b,"#fff",9)+t(151,218,"University report",26,ink,750,"start")+
   [254,280,306,332].map((y,i)=>`<rect x="151" y="${y}" width="${[220,257,192,238][i]}" height="9" rx="4" fill="#CBD5E1"/>`).join("")+
   t(285,446,"The actual report",22,b,650)+
   rect(495,119,410,350,o,"#fffbeb",12)+t(700,159,"File information",27,"#92400e",750)+
   [["Name","Report.pdf"],["Size","240 KB"],["Owner","Alex"],["Access","Read / write"]].map(([key,value],i)=>rect(519,182+i*65,362,54,o,"#fff",7)+t(536,215+i*65,key,21,"#64748b",650,"start")+t(861,215+i*65,value,23,ink,750,"end")).join(""));
  // Four implementation examples share the same visual file abstraction; no claim that their underlying protocols are identical.
  const cards=[["Local filesystem","ext4 · APFS · NTFS",b],["Network file sharing","NFS · SMB",o],["Distributed filesystem","CephFS · Lustre",g],["Remote access / sync","WebDAV · SSHFS · Drive",p]];
  const pc=(x,y,c)=>rect(x,y,100,66,c,"#fff",7)+rect(x+9,y+8,82,44,c,"#eaf2ff",3)+`<path d="M${x+50} ${y+66}v12m-24 0h48" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`;
  const server=(x,y,c)=>rect(x,y,108,66,c,"#f1f5f9",6)+[0,1].map(i=>rect(x+8,y+8+i*26,92,21,c,"#334155",3)+`<circle cx="${x+88}" cy="${y+18+i*26}" r="3" fill="#86efac"/>`).join("");
  cards.forEach(([title,sub,c],i)=>{const x=15+(i%2)*495,y=662+Math.floor(i/2)*285;
   world+=rect(x,y,475,260,c,"#fff",14)+t(x+237.5,y+35,title,27,"#172538",750)+t(x+237.5,y+63,sub,21,c,650);
   world+=smallFolder(x+208,y+78,c)+t(x+237.5,y+145,"Files + folders",17,c,650);
   if(i===0){world+=pc(x+60,y+165,c)+wire(`M${x+170} ${y+197}H${x+305}`,c,"write")+rect(x+315,y+171,95,60,c,"#eaf2ff",8)+t(x+362,y+208,"SSD",20,c,750)}
   else if(i===1){world+=pc(x+25,y+165,c)+pc(x+150,y+165,c)+wire(`M${x+260} ${y+196}H${x+327}`,c,"file")+server(x+337,y+163,c)}
   else if(i===2){[0,1,2].forEach(j=>{world+=wire(`M${x+237} ${y+151}V${y+158+j*3}H${x+75+j*160}V${y+177}`,c,"object")+server(x+21+j*160,y+183,c)})}
   else{world+=pc(x+60,y+165,c)+wire(`M${x+170} ${y+196}H${x+296}`,c,"read")+rect(x+307,y+166,136,68,c,"#f1f5f9",8)+t(x+375,y+191,"Remote",18,c,700)+t(x+375,y+216,"service",18,c,650)}
  });
  world+=rect(20,1265,960,420,gray,"#f8fafc",14)+t(500,1306,"File storage: when does it help?",30,"#172538",750)+
   rect(45,1335,440,310,g,"#fff",12)+t(265,1374,"Strengths",27,g,750)+
   ["Familiar file paths","Shared team documents","Permissions and coordination","Existing file-based apps"].map((s,i)=>t(73,1421+i*51,"+  "+s,22,"#172538",650,"start")).join("")+
   rect(515,1335,440,310,o,"#fff",12)+t(735,1374,"Trade-offs",27,o,750)+
   ["Network round trips","Metadata workload","Concurrent edit coordination","Scale depends on design"].map((s,i)=>t(543,1421+i*51,"–  "+s,22,"#172538",650,"start")).join("");
 }
 host.innerHTML=`<div class="focus-visual"><svg class="focus-world" viewBox="0 28 630 550" role="img" aria-label="${stage==="file-basics"?"File hierarchy, metadata and file access implementations":stage==="format-mount"?"Connect, format, mount and use a hard disk":stage==="stack"?"One computer saving three files to numbered blocks":stage==="k8s"?"Three Kubernetes Pods sharing one NFS invoice":stage==="distributed"?"One object replicated across three storage nodes":stage==="block-intro"?"Customer address form saving Turin to a block device":stage==="file-intro"?"Two clients accessing a shared invoice":stage==="api"?"Object storage API requests and responses for watch.jpg":stage==="object-intro"?"Online shop uploading and retrieving an object through HTTPS":stage==="ownership"?"Client filesystem versus server filesystem: block and NFS I/O":stage==="conflict"?"Two independent ext4 instances writing to the same shared disk":stage==="bucket"?"Amazon S3 style logical bucket containing four independent objects":stage==="shared"?"Two NFS clients accessing one shared file":stage==="object"?"Object key, data and metadata":"File and object access comparison"}"><defs>${marker(o,"file")}${marker(g,"object")}${marker(b,"write")}${marker("#8053c6","read")}${["#326ce5","#16804a","#8053c6","#dc2626"].map(c=>marker(c,"api-"+c.slice(1))).join("")}<clipPath id="${id}-camera-clip" clipPathUnits="userSpaceOnUse"><rect data-focus-clip x="0" y="0" width="1200" height="610"/></clipPath></defs><g clip-path="url(#${id}-camera-clip)">${world}</g></svg></div><aside class="focus-narrative" aria-label="Current teaching points"><div class="focus-stage"></div><h3></h3><div class="focus-terms"></div><code class="focus-code"></code><p></p><div class="focus-progress" aria-hidden="true">${frames.map((_,i)=>`<i data-focus-dot="${i}"></i>`).join("")}</div></aside>`;
 const svg=host.querySelector("svg"),note=host.querySelector("aside");let last=-1;
 const clamp=v=>Math.max(0,Math.min(1,v));
 // The API demo has its own clock. Scrolling chooses the operation and camera;
 // pausing the scroll does not pause the active request/response visualization.
 let apiActive=false,apiRAF=0,apiPhase=-1,apiStart=0,apiReduced=false;
 const apiOps={
  1:{method:"GET",before:false,after:false,reply:"404 Not Found",status:"Object not found",detail:"The key does not exist",color:"#326ce5",response:"#dc2626"},
  2:{method:"PUT",before:false,after:true,reply:"200 OK",status:"Upload completed",detail:"The image is stored",color:"#16804a",response:"#16804a"},
  3:{method:"GET",before:true,after:true,reply:"200 OK · bytes",status:"Image received",detail:"Display the watch photograph",color:"#8053c6",response:"#16804a"},
  4:{method:"DELETE",before:true,after:false,reply:"204 No Content",status:"Delete completed",detail:"The key is removed",color:"#dc2626",response:"#16804a"}
 };
 function apiRender(elapsed){
  const op=apiOps[apiPhase],requestMs=1500,responseMs=1400,cycleMs=3650,first=elapsed<cycleMs,lap=elapsed%cycleMs;
  const arrived=!!op&&(apiReduced||!first||elapsed>=requestMs),complete=!!op&&(apiReduced||!first||elapsed>=requestMs+responseMs);
  const present=op?(arrived?op.after:op.before):false;
  const card=svg.querySelector('[data-api-card="watch.jpg"]'),status=svg.querySelector("[data-api-status]"),detail=svg.querySelector("[data-api-detail]"),preview=svg.querySelector("[data-api-preview]");
  card.dataset.apiPresent=String(present);card.querySelector("[data-api-picture]").setAttribute("opacity",present?"1":".17");
  card.querySelector("rect").setAttribute("stroke",present?"#16804a":"#94a3b8");const label=card.querySelector("[data-api-card-status]");label.textContent=present?"Stored":"Not present";label.setAttribute("fill",present?"#16804a":"#64748b");
  status.textContent=op?(complete?op.status:arrived?"Server response":"Sending "+op.method+" request"):"Ready";
  detail.textContent=op?(complete?op.detail:arrived?"Returning HTTP response":"watch.jpg"):(apiPhase===5?"Other objects are unchanged":"Select an object by key");
  preview.setAttribute("opacity",op&&apiPhase===3&&complete?"1":"0");
  host.dataset.apiPresent=String(present);host.dataset.apiComplete=String(complete);host.dataset.apiOperation=op?.method||"idle";
  const req=svg.querySelector("[data-api-request]"),res=svg.querySelector("[data-api-response]");
  req.textContent=op?op.method+" watch.jpg":"HTTPS request";res.textContent=op?op.reply:"HTTP response";
  req.setAttribute("fill",op?.color||"#326ce5");res.setAttribute("fill",op?.response||"#16804a");
  for(const [name,start,duration,c] of [["request",0,requestMs,op?.color||"#326ce5"],["response",requestMs,responseMs,op?.response||"#16804a"]]){
   const group=svg.querySelector('[data-api-route="'+name+'"]'),path=group.querySelector(":scope > path");
   group.setAttribute("opacity",op?"1":".22");path.setAttribute("stroke",c);
   // Keep the triangle and shaft colors consistent for all operation colors.
   path.setAttribute("marker-end","url(#"+id+"-api-"+c.slice(1)+")");
   group.querySelectorAll("[data-api-packet]").forEach((packet,i)=>{
    const f=(lap-start-i*140)/(duration-280),inside=op&&!apiReduced&&f>0&&f<1,pos=path.getPointAtLength(path.getTotalLength()*clamp(f));
    packet.setAttribute("transform","translate("+pos.x+" "+pos.y+")");packet.setAttribute("opacity",inside?String(Math.min(1,f*12,(1-f)*12)):"0");
    packet.querySelectorAll("circle").forEach((el,j)=>{if(j===1)el.setAttribute("stroke",c);else el.setAttribute("fill",c)});
   });
  }
 }
 function apiTick(now){apiRAF=0;if(!apiActive||apiReduced||!apiOps[apiPhase]||!host.isConnected)return;apiRender(now-apiStart);apiRAF=requestAnimationFrame(apiTick)}

 let workloadRAF=0,workloadActive=false,workloadPhase=-1,workloadReduced=false,workloadStart=0;
 const isWorkload=stage==="block-intro"||stage==="file-intro";
 function workloadRender(elapsed){
  const phase=workloadPhase,block=stage==="block-intro",cycle=3100,lap=elapsed%cycle;
  const target=svg.querySelector('[data-workload-cell="3"]');
  if(target){
   const done=phase>2||phase===2&&(workloadReduced||elapsed>=1500);
   target.querySelector("rect").setAttribute("fill",done?b:sf);
   target.querySelector("rect").setAttribute("stroke",done?b:"#94a3b8");
   target.querySelectorAll("text").forEach(el=>el.setAttribute("fill",done?"#fff":ink));
   target.querySelector("[data-workload-value]").textContent=done?"Turin":"Milan";
   host.dataset.workloadStored=String(done);
  }
  svg.querySelectorAll("[data-workload-route]").forEach(group=>{
   const name=group.dataset.workloadRoute,path=group.querySelector(":scope > path");
   const active=block?(phase===1&&name==="app"||phase===2&&name==="block"):phase===2;
   const start=name.endsWith("return")?1500:0,duration=1400;
   group.setAttribute("opacity",active?"1":phase>=2?".5":".28");
   group.querySelectorAll("[data-workload-packet]").forEach((packet,i)=>{
    const f=(lap-start-i*110)/(duration-220),pos=path.getPointAtLength(path.getTotalLength()*clamp(f));
    packet.setAttribute("transform","translate("+pos.x+" "+pos.y+")");
    packet.setAttribute("opacity",active&&!workloadReduced&&f>0&&f<1?String(Math.min(1,f*12,(1-f)*12)):"0");
   });
  });
 }
 function workloadTick(now){workloadRAF=0;if(!workloadActive||workloadReduced||!host.isConnected)return;workloadRender(now-workloadStart);workloadRAF=requestAnimationFrame(workloadTick)}
 function workloadSetPhase(phase,reduced){
  if(workloadPhase===phase&&workloadReduced===reduced)return;workloadPhase=phase;workloadReduced=reduced;workloadStart=performance.now();workloadRender(0);
  if(workloadRAF){cancelAnimationFrame(workloadRAF);workloadRAF=0}
  if(workloadActive&&!reduced&&(phase===1||phase===2))workloadRAF=requestAnimationFrame(workloadTick);
 }
 function workloadActivate(on){
  workloadActive=on;if(workloadRAF){cancelAnimationFrame(workloadRAF);workloadRAF=0}
  if(on){workloadStart=performance.now();workloadRender(0);if(!workloadReduced&&(workloadPhase===1||workloadPhase===2))workloadRAF=requestAnimationFrame(workloadTick)}
 }

 let placementRAF=0,placementActive=false,placementPhase=-1,placementReduced=false,placementStart=0;
 function placementRender(elapsed){
  const phase=placementPhase,lap=elapsed%4600,arrived=ms=>placementReduced||elapsed>=ms;
  const copied=[0,1,2].map(i=>phase>=3||phase===2&&arrived(1200+i*200));
  const offline=phase>=3,readDone=phase>=4||phase===3&&arrived(3300);
  svg.querySelectorAll("[data-placement-node]").forEach((node,i)=>{
   const failed=offline&&i===0;node.dataset.copy=String(copied[i]);node.dataset.online=String(!failed);
   node.querySelector("[data-placement-copy]").setAttribute("opacity",copied[i]?"1":".12");
   node.querySelector("[data-placement-offline]").setAttribute("opacity",failed?"1":"0");
   const label=node.querySelector("[data-placement-node-status]");label.textContent=failed?"Offline":copied[i]?"Copy stored":"Empty";label.setAttribute("fill",failed?"#dc2626":copied[i]?g:"#64748b");
  });
  const copies=copied.filter(Boolean).length;
  svg.querySelector("[data-placement-status]").textContent=phase===0?"Ready to receive":phase===1?(arrived(1200)?"Upload received":"Receiving bytes…"):phase===2?(copies===3?"Object stored · 3 copies":"Creating copies…"):readDone?"Image retrieved from node 2":"Reading from node 2…";
  svg.querySelector("[data-placement-method]").textContent=phase>=3?"GET":"PUT";
  svg.querySelector("[data-placement-method]").setAttribute("fill",phase>=3?"#8053c6":b);svg.querySelector("[data-placement-return-label]").setAttribute("opacity",phase>=3?"1":"0");
  svg.querySelector("[data-placement-label]").textContent=offline?"Node 1 offline · use node 2":"Service chooses placement";
  // A quiet network when explaining the overview, live flow only in active steps.
  for(const [name,start,duration] of [["upload",0,1200],["copy1",0,1200],["copy2",200,1200],["copy3",400,1200],["get",0,900],["read",900,1200],["return",2100,1200]]){
   const group=svg.querySelector('[data-placement-route="'+name+'"]'),path=group.querySelector(":scope > path"),packet=group.querySelector("[data-placement-packet]");
   const active=phase===1&&name==="upload"||phase===2&&name.startsWith("copy")||phase===3&&["get","read","return"].includes(name);
   const reverse=["get","read","return"].includes(name);
   const duplicate=offline&&(name==="copy2"||name==="upload")||!offline&&reverse;
   group.setAttribute("opacity",active?"1":duplicate?"0":".18");
   const f=(lap-start)/duration,pt=path.getPointAtLength(path.getTotalLength()*clamp(f));
   packet.setAttribute("transform","translate("+pt.x+" "+pt.y+")");
   packet.setAttribute("opacity",active&&!placementReduced&&f>0&&f<1?String(Math.min(1,f*12,(1-f)*12)):"0");
  }
  host.dataset.placementCopies=String(copies);host.dataset.placementReadable=String(readDone);
 }
 function placementTick(now){placementRAF=0;if(!placementActive||placementReduced||!host.isConnected)return;placementRender(now-placementStart);placementRAF=requestAnimationFrame(placementTick)}
 function placementSetPhase(phase,reduced){
  if(placementPhase===phase&&placementReduced===reduced)return;placementPhase=phase;placementReduced=reduced;placementStart=performance.now();placementRender(0);
  if(placementRAF){cancelAnimationFrame(placementRAF);placementRAF=0}if(placementActive&&!reduced&&phase>=1&&phase<=3)placementRAF=requestAnimationFrame(placementTick);
 }
 function placementActivate(on){placementActive=on;if(placementRAF){cancelAnimationFrame(placementRAF);placementRAF=0}if(on){placementStart=performance.now();placementRender(0);if(!placementReduced&&placementPhase>=1&&placementPhase<=3)placementRAF=requestAnimationFrame(placementTick)}}

 let k8sRAF=0,k8sActive=false,k8sPhase=-1,k8sReduced=false,k8sStart=0;
 function k8sRender(elapsed){
  const phase=k8sPhase,lap=elapsed%3500,arrived=ms=>k8sReduced||elapsed>=ms,stored=phase>=2||phase===1&&arrived(1200),read2=phase>=4||phase===3&&arrived(2400),read3=phase>=5||phase===4&&arrived(2400);
  svg.querySelector("[data-k8s-invoice]").setAttribute("opacity",stored?"1":".2");
  const status=svg.querySelector("[data-k8s-file-status]");status.textContent=stored?"Stored":"Not created";status.setAttribute("fill",stored?g:"#64748b");
  const states=[stored?"Invoice saved":phase===1?"Writing invoice…":"Ready",read2?"Invoice received":phase===3?"Reading invoice…":"Ready",read3?"Invoice received":phase===4?"Reading invoice…":"Ready"];
  svg.querySelectorAll("[data-k8s-client-status]").forEach((el,i)=>{el.textContent=states[i];el.setAttribute("fill",states[i].includes("saved")||states[i].includes("received")?g:"#64748b")});
  for(const [name,step,start,duration] of [["write",1,0,1200],["read2",3,0,1200],["return2",3,1200,1200],["read3",4,0,1200],["return3",4,1200,1200]]){
   const group=svg.querySelector('[data-k8s-route="'+name+'"]'),path=group.querySelector(":scope > path"),packet=group.querySelector("[data-k8s-packet]"),active=phase===step,f=(lap-start)/duration,pt=path.getPointAtLength(path.getTotalLength()*clamp(f));
   group.setAttribute("opacity",active?"1":"0");packet.setAttribute("transform","translate("+pt.x+" "+pt.y+")");packet.setAttribute("opacity",active&&!k8sReduced&&f>0&&f<1?String(Math.min(1,f*12,(1-f)*12)):"0");
  }
  host.dataset.k8sStored=String(stored);host.dataset.k8sRead2=String(read2);host.dataset.k8sRead3=String(read3);
 }
 function k8sTick(now){k8sRAF=0;if(!k8sActive||k8sReduced||!host.isConnected)return;k8sRender(now-k8sStart);k8sRAF=requestAnimationFrame(k8sTick)}
 function k8sSetPhase(phase,reduced){if(k8sPhase===phase&&k8sReduced===reduced)return;k8sPhase=phase;k8sReduced=reduced;k8sStart=performance.now();k8sRender(0);if(k8sRAF){cancelAnimationFrame(k8sRAF);k8sRAF=0}if(k8sActive&&!reduced&&[1,3,4].includes(phase))k8sRAF=requestAnimationFrame(k8sTick)}
 function k8sActivate(on){k8sActive=on;if(k8sRAF){cancelAnimationFrame(k8sRAF);k8sRAF=0}if(on){k8sStart=performance.now();k8sRender(0);if(!k8sReduced&&[1,3,4].includes(k8sPhase))k8sRAF=requestAnimationFrame(k8sTick)}}

 let stackRAF=0,stackActive=false,stackPhase=-1,stackReduced=false,stackStart=0;
 function stackRender(elapsed){
  const phase=stackPhase,lap=elapsed%4500,colors=[b,o,g],names=["Profile","Invoice","Photo"];
  svg.querySelectorAll("[data-stack-block]").forEach(cell=>{const owner=Number(cell.dataset.stackOwner),done=owner>=0&&(phase>=4||phase===3&&(stackReduced||elapsed>=1100+owner*650));cell.dataset.stored=String(done);
   cell.querySelector("rect").setAttribute("fill",done?colors[owner]:"#fff");cell.querySelector("rect").setAttribute("stroke",done?colors[owner]:"#94a3b8");
   cell.querySelectorAll("text").forEach(e=>e.setAttribute("fill",done?"#fff":"#334155"));cell.querySelector("[data-stack-value]").textContent=done?names[owner]:"—";
  });
  svg.querySelectorAll("[data-stack-route]").forEach(group=>{const name=group.dataset.stackRoute,owner=Number(group.dataset.stackFile),file=name.startsWith("file"),active=file?phase===1:phase===3,path=group.querySelector(":scope > path"),packet=group.querySelector("[data-stack-packet]"),fraction=(lap-owner*650)/1100,pt=path.getPointAtLength(path.getTotalLength()*clamp(fraction));
   group.setAttribute("opacity",active?"1":phase>=4?".4":".12");packet.setAttribute("transform","translate("+pt.x+" "+pt.y+")");packet.setAttribute("opacity",active&&!stackReduced&&fraction>0&&fraction<1?String(Math.min(1,fraction*12,(1-fraction)*12)):"0");
  });host.dataset.stackStored=String(svg.querySelectorAll('[data-stack-block][data-stored="true"]').length);
 }
 function stackTick(now){stackRAF=0;if(!stackActive||stackReduced||!host.isConnected)return;stackRender(now-stackStart);stackRAF=requestAnimationFrame(stackTick)}
 function stackSetPhase(phase,reduced){if(stackPhase===phase&&stackReduced===reduced)return;stackPhase=phase;stackReduced=reduced;stackStart=performance.now();stackRender(0);if(stackRAF){cancelAnimationFrame(stackRAF);stackRAF=0}if(stackActive&&!reduced&&[1,3].includes(phase))stackRAF=requestAnimationFrame(stackTick)}
 function stackActivate(on){stackActive=on;if(stackRAF){cancelAnimationFrame(stackRAF);stackRAF=0}if(on){stackStart=performance.now();stackRender(0);if(!stackReduced&&[1,3].includes(stackPhase))stackRAF=requestAnimationFrame(stackTick)}}

 let mountRAF=0,mountActive=false,mountPhase=-1,mountReduced=false,mountStart=0,mountFS="ext4";
 const mountChoices=stage==="format-mount"?document.createElement("div"):null;
 if(mountChoices){mountChoices.className="labctl mount-choices";mountChoices.setAttribute("role","group");mountChoices.setAttribute("aria-label","Choose a Linux filesystem");mountChoices.hidden=true;
  for(const name of ["ext4","XFS","Btrfs"]){const button=document.createElement("button");button.type="button";button.textContent=name;button.dataset.mountChoice=name;button.setAttribute("aria-pressed",String(name===mountFS));button.onclick=e=>{e.stopPropagation();mountFS=name;for(const btn of mountChoices.querySelectorAll("button")){btn.setAttribute("aria-pressed",String(btn.dataset.mountChoice===name));btn.classList.toggle("active",btn.dataset.mountChoice===name)}mountRender(performance.now()-mountStart);};mountChoices.append(button)}
  note.querySelector("p").after(mountChoices);mountChoices.querySelector("button").classList.add("active");
 }
 function mountRender(elapsed){
  const phase=mountPhase,arrived=ms=>mountReduced||elapsed>=ms,attach=phase===0?0:phase===1&&!mountReduced?clamp(elapsed/1100):1,connected=phase>=2||phase===1&&arrived(1100),formatted=phase>=5||phase===4&&arrived(1250),mounted=phase>=6||phase===5&&arrived(1000),stored=phase>=7||phase===6&&arrived(1450),received=phase===7&&arrived(1450);
  const el=k=>svg.querySelector("[data-mount-"+k+"]"),set=(k,value,color)=>{const node=el(k);node.textContent=value;if(color)node.setAttribute("fill",color)};
  el("disk").setAttribute("transform","translate("+((1-attach)*24)+" "+((1-attach)*65)+")");el("cable").setAttribute("opacity",phase===1?String(attach):connected?"1":"0");el("cable").querySelector("path").setAttribute("stroke-dasharray",(phase===1?148*attach:148)+" 148");el("failed").setAttribute("opacity",phase===2?"1":"0");
  set("device",connected?"/dev/sdb":phase===1?"Connecting…":"No disk connected",b);
  set("fs",formatted?mountFS:phase===4?"Creating "+mountFS+"…":phase===3?mountFS+" selected":"No filesystem",o);
  set("mountpoint",mounted?"Mounted at /data":phase===5?"Mounting at /data…":"Not mounted",mounted?g:o);const folder=el("folder"),mountProgress=phase===5&&!mountReduced?clamp(elapsed/1000):mounted?1:0;folder.setAttribute("opacity",String(mountProgress));folder.setAttribute("transform","translate("+((1-mountProgress)*40)+" 0)");
  set("app",received?"Received: City: Turin":phase===7?"Reading file…":stored?"Saved /data/profile.txt":phase===6?"Writing file…":mounted?"Ready to save a file":"Waiting for storage",stored||mounted?g:"#64748b");
  set("diskstate",connected?"Connected · /dev/sdb":phase===1?"Connecting…":"Disconnected",connected?g:"#64748b");
  set("diskfs",formatted?mountFS+" filesystem":phase===4?"Initializing metadata…":"Raw logical blocks",formatted?o:"#64748b");
  svg.querySelectorAll("[data-mount-block]").forEach((cell,i)=>{const meta=[0,1].includes(i)&&(formatted||phase===4&&arrived(500+i*550)),data=stored&&i===3,fill=data?g:meta?"#b7791f":"#fff",r=cell.querySelector("rect"),v=cell.querySelector("[data-mount-cell]");r.setAttribute("fill",fill);r.setAttribute("stroke",data?g:meta?o:"#94a3b8");v.textContent=data?"Turin":meta?"Meta":"—";v.setAttribute("fill",data||meta?"#fff":"#64748b")});
  for(const [name,step] of [["write",6],["read",7]]){const route=svg.querySelector('[data-mount-route="'+name+'"]'),packet=route.querySelector("[data-mount-packet]"),path=route.querySelector(":scope > path"),active=phase===step,frac=clamp((elapsed%3000)/1450),pt=path.getPointAtLength(path.getTotalLength()*frac);
   route.setAttribute("opacity",active?"1":"0");packet.setAttribute("transform","translate("+pt.x+" "+pt.y+")");packet.setAttribute("opacity",active&&!mountReduced&&frac>0&&frac<1?String(Math.min(1,frac*12,(1-frac)*12)):"0");
  }
  if(mountChoices){mountChoices.hidden=phase!==3;mountChoices.style.display=phase===3?"flex":"none"}
  host.dataset.mountConnected=String(connected);host.dataset.mountFormatted=String(formatted);host.dataset.mountMounted=String(mounted);host.dataset.mountStored=String(stored);host.dataset.mountReceived=String(received);host.dataset.mountFs=mountFS;
 }
 function mountTick(now){mountRAF=0;if(!mountActive||mountReduced||!host.isConnected)return;const elapsed=now-mountStart;mountRender(elapsed);if([6,7].includes(mountPhase)||elapsed<1500)mountRAF=requestAnimationFrame(mountTick)}
 function mountSetPhase(phase,reduced){if(mountPhase===phase&&mountReduced===reduced)return;mountPhase=phase;mountReduced=reduced;mountStart=performance.now();mountRender(0);if(mountRAF){cancelAnimationFrame(mountRAF);mountRAF=0}if(mountActive&&!reduced&&[1,4,5,6,7].includes(phase))mountRAF=requestAnimationFrame(mountTick)}
 function mountActivate(on){mountActive=on;if(mountRAF){cancelAnimationFrame(mountRAF);mountRAF=0}if(on){mountStart=performance.now();mountRender(0);if(!mountReduced&&[1,4,5,6,7].includes(mountPhase))mountRAF=requestAnimationFrame(mountTick)}}

 let fbRAF=0,fbActive=false,fbPhase=-1,fbReduced=false,fbStart=0;
 function fbRender(elapsed){
  const step=fbPhase===1?(fbReduced?3:Math.min(3,Math.floor(elapsed/850))):fbPhase>=2?3:0;
  const paths=["/","/Documents","/Documents/Work","/Documents/Work/Report.pdf"],keys=["root","docs","work","report"];
  svg.querySelectorAll("[data-fb-view]").forEach(node=>{node.setAttribute("opacity",node.dataset.fbView===(["save","open","details"][fbPhase]||"none")?"1":"0")});
  svg.querySelector("[data-fb-path]").textContent=paths[step];
  svg.querySelectorAll("[data-fb-folder]").forEach(node=>node.setAttribute("opacity",node.dataset.fbFolder===keys[step]?"1":"0"));
  svg.querySelector("[data-fb-open-action]").textContent=["Open Documents","Open Work","Open Report.pdf",""][step];
  const saved=fbPhase===0&&(fbReduced||elapsed>=1250),fraction=clamp(elapsed/1250),packet=svg.querySelector("[data-fb-packet]");
  svg.querySelector("[data-fb-saved]").setAttribute("opacity",saved?"1":"0");packet.setAttribute("transform","translate("+(439+113*fraction)+" 294)");packet.setAttribute("opacity",fbPhase===0&&!fbReduced&&fraction>0&&fraction<1?String(Math.min(1,fraction*8,(1-fraction)*8)):"0");
  host.dataset.fbPathStep=String(step);host.dataset.fbSaved=String(saved);
 }
 function fbTick(now){fbRAF=0;if(!fbActive||fbReduced||!host.isConnected)return;const elapsed=now-fbStart;fbRender(elapsed);if(elapsed<(fbPhase===0?1350:2650))fbRAF=requestAnimationFrame(fbTick)}
 function fbSetPhase(phase,reduced){if(fbPhase===phase&&fbReduced===reduced)return;fbPhase=phase;fbReduced=reduced;fbStart=performance.now();fbRender(0);if(fbRAF){cancelAnimationFrame(fbRAF);fbRAF=0}if(fbActive&&!reduced&&[0,1].includes(phase))fbRAF=requestAnimationFrame(fbTick)}
 function fbActivate(on){fbActive=on;if(fbRAF){cancelAnimationFrame(fbRAF);fbRAF=0}if(on){fbStart=performance.now();fbRender(0);if(!fbReduced&&[0,1].includes(fbPhase))fbRAF=requestAnimationFrame(fbTick)}}
 function setActive(on){if(stage==="file-basics"){fbActivate(on);return}if(stage==="format-mount"){mountActivate(on);return}if(stage==="stack"){stackActivate(on);return}if(stage==="k8s"){k8sActivate(on);return}if(stage==="distributed"){placementActivate(on);return}if(isWorkload){workloadActivate(on);return}if(stage!=="api")return;apiActive=on;if(apiRAF){cancelAnimationFrame(apiRAF);apiRAF=0}if(on){apiStart=performance.now();apiRender(0);if(!apiReduced&&apiOps[apiPhase])apiRAF=requestAnimationFrame(apiTick)}}
 function apiSetPhase(phase,reduced){
  if(apiPhase===phase&&apiReduced===reduced)return;apiPhase=phase;apiReduced=reduced;apiStart=performance.now();
  if(apiRAF){cancelAnimationFrame(apiRAF);apiRAF=0}apiRender(0);
  if(apiActive&&!apiReduced&&apiOps[apiPhase])apiRAF=requestAnimationFrame(apiTick);
 }

 function setProgress(p,{reduced=false}={}){
  p=clamp(Number(p)||0);const raw=p*(frames.length-1),lo=Math.floor(raw),hi=Math.min(lo+1,frames.length-1),local=raw-lo,phase=Math.min(frames.length-1,Math.round(raw)),f=frames[phase],ease=local*local*(3-2*local);
  const a=frames[lo].box,z=frames[hi].box,box=reduced?f.box:a.map((x,i)=>x+(z[i]-x)*ease);
  svg.setAttribute("viewBox",box.map(n=>n.toFixed(3)).join(" "));const clip=svg.querySelector("[data-focus-clip]");["x","y","width","height"].forEach((key,i)=>clip.setAttribute(key,box[i].toFixed(3)));host.dataset.focusProgress=p.toFixed(4);host.dataset.focusPhase=String(phase);
  if(stage==="object"){const emphasis=(f,k)=>f.focus==="all"||f.focus===k?1:.13;svg.querySelectorAll("[data-object-part]").forEach(el=>{const k=el.dataset.objectPart;el.setAttribute("opacity",String(reduced?emphasis(f,k):emphasis(frames[lo],k)+(emphasis(frames[hi],k)-emphasis(frames[lo],k))*ease))})}

  if(stage==="shared"){
   const timeline=reduced?phase/(frames.length-1):p,stored=timeline>=.42,received=timeline>=.75,value=svg.querySelector("[data-shared-value]");
   value.textContent=stored?"Turin":"Milan";value.setAttribute("fill",stored?"#166534":"#92400e");
   svg.querySelector("[data-shared-result]").setAttribute("opacity",received?"1":"0");
   host.dataset.sharedValue=stored?"Turin":"Milan";host.dataset.sharedReceived=received?"Turin":"—";
   const routes=[["write",.12,.42],["read",.52,.64],["return",.64,.75]];
   for(const [name,start,end] of routes){
    const group=svg.querySelector('[data-shared-route="'+name+'"]'),packet=group.querySelector("[data-shared-packet]"),path=group.querySelector(":scope > path"),f=clamp((p-start)/(end-start)),pos=path.getPointAtLength(path.getTotalLength()*f);
    group.setAttribute("opacity",timeline>=start?"1":".18");packet.setAttribute("transform","translate("+pos.x+" "+pos.y+")");
    packet.setAttribute("opacity",!reduced&&p>start&&p<end?String(Math.min(1,f*12,(1-f)*12)):"0");
    svg.querySelector("[data-shared-"+name+"-label]").setAttribute("opacity",timeline>=start?"1":"0");
   }
  }

  if(stage==="bucket"){
   const emphasis=(frame,k)=>frame.focus==="all"||frame.focus==="keys"&&k!=="name"||frame.focus==="name"&&k==="name"||frame.focus==="shirt"&&k==="0"||frame.focus==="prefix"&&(k==="0"||k==="1")?1:.18;
   const mix=(a,b)=>reduced?b:a+(b-a)*ease;
   const val=k=>reduced?emphasis(f,k):mix(emphasis(frames[lo],k),emphasis(frames[hi],k));
   svg.querySelector("[data-bucket-name]").setAttribute("opacity",String(val("name")));
   svg.querySelectorAll("[data-bucket-object]").forEach(el=>el.setAttribute("opacity",String(val(el.dataset.bucketObject))));
   const weight=frame=>frame.focus==="prefix"?1:0,mark=reduced?weight(f):mix(weight(frames[lo]),weight(frames[hi]));
   svg.querySelectorAll("[data-bucket-prefix]").forEach(el=>{const on=Number(el.dataset.bucketPrefix)<2;el.setAttribute("fill",on&&mark>.5?"#16804a":"#31551b");el.setAttribute("font-weight",on&&mark>.5?"800":"650");el.setAttribute("text-decoration",on&&mark>.5?"underline":"none")});
  }

  if(stage==="conflict"){
   const timeline=reduced?phase/(frames.length-1):p,first=timeline>=.35,second=timeline>=.87,cell=svg.querySelector('[data-conflict-cell="3"]'),value=cell.querySelector("[data-conflict-data]"),color=second?"#dc2626":first?"#326ce5":"#94a3b8";
   cell.querySelector("rect").setAttribute("fill",first?color:"var(--surface)");cell.querySelector("rect").setAttribute("stroke",color);
   cell.querySelectorAll("text").forEach(el=>el.setAttribute("fill",first?"#fff":"var(--ink)"));value.textContent=second?"Photo":first?"Invoice":"Free";
   svg.querySelector('[data-conflict-belief="0"]').textContent=first?"Block 3: Invoice":"Block 3: Free";
   svg.querySelector('[data-conflict-belief="1"]').textContent=second?"Block 3: Photo":first?"Block 3: Free (stale)":"Block 3: Free";
   svg.querySelector("[data-conflict-warning]").setAttribute("opacity",second?"1":"0");
   host.dataset.conflictValue=value.textContent;host.dataset.conflictState=second?"corruption":first?"allocated":"free";
   for(const [name,start,end] of [["first",.12,.35],["second",.65,.87]]){
    const group=svg.querySelector('[data-conflict-route="'+name+'"]'),packet=group.querySelector("[data-conflict-motion]"),path=group.querySelector(":scope > path"),f=clamp((timeline-start)/(end-start)),pos=path.getPointAtLength(path.getTotalLength()*f);
    group.setAttribute("opacity",timeline>=start?"1":".18");packet.setAttribute("transform","translate("+pos.x+" "+pos.y+")");
    packet.setAttribute("opacity",!reduced&&timeline>start&&timeline<end?String(Math.min(1,f*12,(1-f)*12)):"0");
    svg.querySelector("[data-conflict-"+name+"-label]").setAttribute("opacity",timeline>=start?"1":"0");
   }
  }

  if(stage==="ownership"){
   const timeline=reduced?phase/(frames.length-1):p;
   const emphasis=(fr,k)=>fr.focus==="all"||fr.focus===k||fr.focus==="block-path"&&k==="block-network"||fr.focus==="file-client"&&k==="file-network"||fr.focus==="file-server"&&k==="file-network"?1:.23;
   svg.querySelectorAll("[data-ownership-part]").forEach(el=>{const k=el.dataset.ownershipPart;el.setAttribute("opacity",String(reduced?emphasis(f,k):emphasis(frames[lo],k)+(emphasis(frames[hi],k)-emphasis(frames[lo],k))*ease))});
   for(const [kind,done] of [["block",.47],["file",.90]]){
    const cell=svg.querySelector('[data-ownership-cell="'+kind+'-3"]'),stored=timeline>=done,c=stored?"#326ce5":"#94a3b8";
    cell.querySelector("rect").setAttribute("fill",stored?c:"var(--surface)");cell.querySelector("rect").setAttribute("stroke",c);
    cell.querySelectorAll("text").forEach(el=>el.setAttribute("fill",stored?"#fff":"var(--ink)"));cell.querySelector("[data-ownership-data]").textContent=stored?"Milan":"—";
    host.dataset[kind+"Stored"]=String(stored);
   }
   for(const [name,start,end] of [["block-net",.26,.39],["block-disk",.39,.47],["file-net",.54,.70],["file-fs",.70,.74],["file-disk",.78,.90]]){
    const group=svg.querySelector('[data-ownership-route="'+name+'"]'),packet=group.querySelector("[data-ownership-packet]"),path=group.querySelector(":scope > path"),f=clamp((timeline-start)/(end-start)),pos=path.getPointAtLength(path.getTotalLength()*f);
    group.setAttribute("opacity",timeline>=start?"1":".28");packet.setAttribute("transform","translate("+pos.x+" "+pos.y+")");
    packet.setAttribute("opacity",!reduced&&timeline>start&&timeline<end?String(Math.min(1,f*12,(1-f)*12)):"0");
   }
  }

  if(stage==="object-intro"){
   const timeline=clamp(reduced?phase/5:p*(frames.length-1)/5),stored=timeline>=.39,received=timeline>=.78;
   for(const [selector,on] of [["stored",stored],["empty",!stored],["received",received],["placeholder",!received]])svg.querySelector("[data-intro-"+selector+"]").setAttribute("opacity",on?"1":"0");
   host.dataset.introStored=String(stored);host.dataset.introReceived=String(received);
   for(const [name,start,end] of [["put",.24,.39],["get",.48,.61],["response",.63,.78]]){
    const group=svg.querySelector('[data-intro-route="'+name+'"]'),packet=group.querySelector("[data-intro-packet]"),path=group.querySelector(":scope > path"),f=clamp((timeline-start)/(end-start)),pos=path.getPointAtLength(path.getTotalLength()*f);
    group.setAttribute("opacity",timeline>=start?"1":".22");packet.setAttribute("transform","translate("+pos.x+" "+pos.y+")");
    packet.setAttribute("opacity",!reduced&&timeline>start&&timeline<end?String(Math.min(1,f*12,(1-f)*12)):"0");
    svg.querySelector('[data-intro-label="'+name+'"]').setAttribute("opacity",timeline>=start?"1":".22");
   }
  }
  if(stage==="file-basics")fbSetPhase(phase,reduced);
  if(stage==="format-mount")mountSetPhase(phase,reduced);
  if(stage==="stack")stackSetPhase(phase,reduced);
  if(stage==="k8s")k8sSetPhase(phase,reduced);
  if(stage==="distributed")placementSetPhase(phase,reduced);
  if(isWorkload)workloadSetPhase(phase,reduced);
  if(stage==="api")apiSetPhase(phase,reduced);
  if(last!==phase){last=phase;note.style.setProperty("--focus-color",f.color);note.querySelector(".focus-stage").textContent=f.tag;note.querySelector("h3").textContent=f.title;const terms=note.querySelector(".focus-terms");terms.hidden=f.terms.length===0;terms.replaceChildren(...f.terms.map(term=>{const el=document.createElement("span");el.textContent=term;return el}));const code=note.querySelector("code");code.textContent=f.code;code.hidden=!f.code;note.querySelector("p").textContent=f.sub;note.querySelectorAll("i").forEach((e,i)=>e.classList.toggle("active",i===phase));}
  const opacity=reduced?1:clamp(Math.abs(local-.5)*5);
  note.style.opacity=String(opacity);note.style.transform=reduced?"none":`translateY(${(1-opacity)*(local<.5?-9:9)}px)`;
  // Scrub request packets as well; no independent time-based animation in this story.
  svg.querySelectorAll(".focus-packet animateMotion").forEach(m=>m.setAttribute("repeatCount","1"));svg.pauseAnimations?.();svg.setCurrentTime?.(reduced?0.9:(p*7.2)%1.8);
 }
 setProgress(0);return {setProgress,setActive,count:frames.length,svg,frames};
}
window.StorageFocusStory={create,has:stage=>Boolean(stories[stage]),countFor:stage=>stories[stage]?.length||1};
})(window);
