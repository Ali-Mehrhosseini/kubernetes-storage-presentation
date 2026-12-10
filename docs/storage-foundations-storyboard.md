# Storage foundations — source-to-stage record

Source: the new conversation's Chapters 1–5, including all three comprehension checks. This is a reconstructed audience storyboard and condensed study explanation, not a verbatim transcript or pixel-exact copy. Original storage-types.js is retained unchanged for the existing application tables and source history. The new module augments the same Reveal topic and existing builder. Existing title-based profile selections are preserved for 13 matching titles; new stages must be enabled in saved profiles, and a fresh all-stage profile is recommended to preserve the new causal order.

1. **ssd — A disk exposes numbered logical blocks**: A new 1 TB SSD exposes logical storage addresses, not folders, photographs or documents. The operating system can read block 5, write block 12 or update block 17. The storage device does not interpret the meaning of the bytes. A real device exposes far more blocks.

2. **rw — Read and write individual blocks**: A logical block device allows independent reads and writes at particular addresses. Block 3 contains encoded bytes representing Unpaid. Read it, write Paid, then read again. Other seven blocks remain unchanged in this simplified operation; a database update in reality can involve multiple writes.

3. **files — Files give data meaningful names**: The SSD exposes numbered blocks, but applications want names such as report.pdf. The filesystem translates between names, file offsets and allocated blocks. Examples include ext4, XFS, APFS and NTFS.

4. **allocation — A filesystem maps files to blocks**: A filesystem finds suitable free blocks, stores file contents and maintains metadata. report.pdf maps to 1, 2, 9; photo.jpg to 4, 5, 6; database.db to 11, 12, 14, 15. Blocks need not be adjacent. Select a file to see its illustrative allocation.

5. **stack — Block storage: how it works**: PostgreSQL understands orders; the filesystem maps file offsets to logical blocks; the block device exposes logical addresses. In the example, PostgreSQL updates order #1042 through ext4 and /dev/sdb. Real updates can involve transaction logs and filesystem metadata.

6. **remote — A remote volume can look like a local disk**: Local SSD and remote block storage expose a block-device interface. AWS EBS, Longhorn and Ceph RBD can provide virtual disks. A new empty EBS volume exposes a block device; a filesystem can be created and mounted on it. Block storage describes an interface, not the physical location of the disk.

7. **block-apps — Block storage: applications**: Block storage is particularly suitable for low latency and frequent small updates. Popular technologies: AWS EBS, Longhorn, Ceph RBD, iSCSI and local SSDs.

8. **local — Two computers have independent filesystems**: Computer 1 creates report.pdf on its own SSD. Computer 2 cannot immediately access it, because each has its own disk and filesystem. Both employees need to share documents.

9. **conflict — Sharing an ordinary ext4 disk can corrupt data**: Two hosts independently mounting the same ordinary ext4 filesystem read-write can have stale metadata and caches. Both see block 3 as free. Computer 1 allocates it for invoice.pdf; Computer 2 may still believe it is free and allocate it for photo.jpg. The second write can overwrite data and corrupt metadata. This is a simplified possible conflict, not a guaranteed event. Cluster filesystems such as GFS2 use distributed coordination.

10. **server — Move filesystem management to the storage server**: Instead of sharing direct access to a disk, clients ask the storage server to create files. The server's filesystem allocates blocks and maintains metadata. The clients no longer independently manage allocation on the shared disk.

11. **nfs — File storage: how it works**: NFS means Network File System. Clients mount a remote directory using NFS client software. In this example ext4 runs on the storage server and manages /shared. Clients can still have local ext4 filesystems for their own operating systems. They do not independently mount the shared backing block device.

12. **shared — Two clients read and write the same file**: Both computers mount /shared and access orders.txt. Write Paid from either computer, then read from the other. The file is shared, not copied. This assumes completed writes and subsequent fresh reads; NFS caches and concurrent edits still require appropriate synchronization.

13. **ownership — Block versus NFS: where the filesystem lives**: Block storage exposes a virtual disk; the client filesystem manages block allocation. NFS exposes shared files and directories; the server filesystem manages backing allocation. The client does not format the NFS share. Both may use SSDs underneath. AWS EBS is a block example and AWS EFS a file example.

14. **k8s — Three Kubernetes workers share one directory**: Three Pods on different workers mount /shared from the same NFS server, with appropriate access. This illustrates file storage for shared Kubernetes volumes and motivates NFS, CephFS and Longhorn's NFS-based RWX implementation.

15. **file-apps — File storage: applications**: File storage is particularly useful when multiple machines need a shared filesystem. Popular technologies: NFS, SMB, AWS EFS, CephFS and Azure Files.

16. **growth — The online shop grows to 100 million images**: Initially 100 product photographs on NFS, later 1 million and 100 million. At 2 MB per image: 200 MB, 2 TB, 200 TB (decimal). File storage can scale very far; CephFS and Amazon EFS are examples. For independent product photos we usually need upload, retrieve, replace and delete rather than mounted directories, arbitrary in-place writes or shared file locking.

17. **interface — A path versus an object key**: With NFS an application opens /shared/products/shirt.jpg. With a native object API it can request GET /products/shirt.jpg (simplified HTTP example). The application does not need to mount a disk or a shared filesystem.

18. **object — An object contains data, a key and metadata**: The key identifies an object within a bucket. Data contains the actual photograph bytes. Metadata can include system-maintained and user-defined information: Content-Type image/jpeg, size 2 MB and category clothing in the example.

19. **bucket — A bucket is a logical container**: The bucket shop-storage contains products/shirt.jpg (2 MB), products/shoes.jpg (3 MB), videos/demo.mp4 (800 MB), backups/db.zip (5 GB). A conventional S3 general-purpose bucket uses full keys; a slash is part of the key, not necessarily a real directory. Objects may be placed on many storage devices.

20. **api — Object storage: how it works**: Choose shirt.jpg, shoe.jpg or watch.jpg. Initially shirt and shoe exist; watch does not. PUT stores an object, GET retrieves bytes or returns not found, DELETE removes the object from the current view. This example assumes no versioning. The application does not know physical block addresses.

21. **distributed — The service hides physical data placement**: A conceptual distributed object service manages placement and protection, possibly replication or erasure coding. The app asks for an object by key rather than locating storage nodes. This is not an Amazon S3 internal implementation diagram. Ceph RGW and MinIO provide object interfaces.

22. **object-apps — Object storage: applications**: Object storage is particularly suitable for massive amounts of independent data. Traditional S3-style object storage generally replaces an object when updating its contents rather than modifying arbitrary blocks in place. Technologies: Amazon S3, MinIO, Ceph RGW, Google Cloud Storage and Azure Blob Storage.

23. **update — Interactive comparison**: Change D to D′ in A–H. For block storage write the affected logical block. For file storage write the affected range of a named file. For conventional S3 PutObject replace the complete object contents, even though only D changes. Special object APIs and features may differ and partial reads are supported. Logical update scope, not measured physical writes.

24. **shop — Online shop: order #1042**: The database handles orders and payments (block storage, AWS EBS); employees share invoices (file storage, AWS EFS); customers retrieve independent product media (object storage, Amazon S3). One application can use all three interfaces.

25. **overview — Three storage interfaces**: Block storage stores data in blocks, like a virtual hard disk. File storage stores data in files and directories. Object storage stores independent objects identified by keys. The important difference is how an application accesses data, not necessarily how the SSD physically stores it.

26. **compare — Compare the three interfaces**: Compare access units, interfaces, partial updates, shared access, strengths, workloads and AWS services. The same data can be exposed through different interfaces; select storage based on the workload.

27. **tech — Kubernetes storage technologies**: AWS EBS: Block; AWS EFS: File; Amazon S3: Object; Longhorn: primarily block, RWX through NFS; Ceph RBD: block; CephFS: file; Ceph RGW: object; MinIO: object; NFS: file-access protocol. Ceph can provide all three interfaces.

28. **quiz — Test your understanding**: Three understanding checks from the new lesson: an empty EBS volume; filesystem ownership on NFS; and selecting storage for database orders, shared invoices and product photographs.

29. **rule — Remember the simple rule**: Block storage exposes addressable blocks, file storage exposes a shared filesystem and object storage exposes independently identifiable objects through an API. The fundamental difference is how applications access data and what responsibilities the storage system handles on their behalf.

Design: native Reveal fragment-compatible staged lesson; shared label and connector renderer, finite replay for discrete I/O demonstrations, continuous explanatory motion for PostgreSQL and shop active paths. No new dependencies. Static comparisons remain static. Study explanations available through existing Explanation view. Scope: illustrative, no measurements. Source details include 1 TB SSD, 24 logical blocks, Paid/Unpaid, exact file allocations, dual-host conflict, NFS read/write/reset, scaling 100 to 100 million at 2 MB, object key/data/metadata, bucket values, PUT/GET/DELETE/reset, distributed conceptual placement, A–H and D′, three original comprehension checks. Source-model smoke and state assertions passed; browser QA and screenshot inspection pending. Review branch only, no main merge.

Follow-up source check: all 13 previous profile titles retained; the original three-interface summary is now a final recap, after the causal teaching sequence. Explicit backing disk under the server ext4 filesystem. Quiz feedback shown after selection.

## Scroll-first revision
The original one-section mutable presentation could not support real scrolling. The new audience route uses 42 native Reveal 5.1 sections for the 29 canonical source stages, including explicit successive demonstration beats for block reads/writes, conflicting allocation, shared file, growth, object operations and update scope. Independent state per beat; interactions remain editable and do not auto-advance. The original workspace remains the canonical study and builder route. Existing profiles filter/reorder canonical stages before expanding each into scroll beats. Single native section per beat avoids the previous multi-fragment scroll range ambiguity. Stronger semantic fills, physical SSD representation, file-browser scene, larger packet motion and active state highlighting. No unrelated topics altered. Browser and visual acceptance pending.

## Allocation animation refinement
The file-to-block map is now explicit, with distinct routing lanes above each row and a right-side bypass to the second row. Only the selected file's exact destination addresses receive animated lookup indicators. This is a conceptual mapping demonstration, not repeated physical writes or simultaneous device requests. Three native scroll beats retain the same 29 canonical stages and expand the audience deck to 44. All original file selectors remain. Browser QA checks actual per-block destinations, arrow gaps and motion. No source values changed.

## Presenter keyword cues
All 29 canonical concepts and 44 scroll beats have three concise term/meaning pairs derived from the accessible Chapters 1–5 teaching conversation. Dynamic cue content follows file selection, block I/O, conflict, NFS, scale, object API, update mode and quiz state; quiz feedback only after selection. The cue row is below the visual and above interactions, with staggered fade/translation on activation or action, respecting reduced motion. No long transcript footer; complete study explanations remain in the workspace. QA asserts cue coverage, geometry and clipping. The prior allocation endpoint audit accidentally selected the arrow marker's internal path instead of the shaft; changed to direct-child selector, awaiting browser rerun.

## Single block I/O simulator
Replaced the three duplicated read/write scroll beats with one interactive page (42 audience stages, 29 canonical concepts). All eight addresses visibly numbered. Separate downward request and upward response routes terminate at block 3 itself. Read does not change contents; write commits Paid at the end of the request, then returns an acknowledgement; completion appears only after response. Each click triggers one finite operation; reset cancels an outstanding operation; navigation completes an in-flight demonstration consistently. Reduced-motion mode applies the same logical operation immediately. Existing speaking cues update on each phase. Workspace retains immediate logical control semantics. Browser regression tests same-page read/write/read/reset and actual direction of motion. Earlier cue/scroll run passed workspace and all first-viewport scene checks, but timed out in mode/navigation tests. No merge.

## Local versus remote storage: physical topology
Replace the two misleading same-boundary stacks with one stable client computer (Linux device /dev/sdb), an internal SSD, an explicitly separate storage server and the network gap. Two selectable conceptual alternative attachments, not two copies of the same volume or an actual migration. Same logical block 3 request; only the chosen route animates, all addresses visible and exact target selected. Remote volume represents a logical address space, not a physical disk mapping. Server hardware is illustrative, not vendor-specific. Original concept and stage count preserved. State-driven speaking cues and endpoint/motion browser assertions. No main changes.

## Numeric data and continuous I/O illustration
At the user's request the block-only simulator now uses numeric data rather than payment labels: block 3 initially stores 45 and a write replaces it with 78; other blocks have distinct numeric values. Addresses remain separately labeled. The initial operation retains causal request, data update on arrival, and acknowledgement/return, followed by continuous explanatory packets on both routes using the shared constant-velocity Longhorn renderer. These depict repeated reads or repeated same-value writes, not additional mutations. Stop ends the stream without changing stored data; Reset restores 45. Offscreen pause and reduced-motion behavior preserved. NFS and database examples unchanged. Added browser assertions for continuous motion after completion and Stop retaining the value.

## One simulation, stable technical keywords
User rejected duplicate pages that already have controls and term-plus-explanation footers. Collapse the three allocation beats into one canonical scene, keeping file selectors and all destination-specific motion. 40 scroll stages remain. Replace all 29 concept cue records with three short technical terms from their corresponding teaching material; no simulation status, sample values, definitions or explanatory sentences. Reveal only on scene entry, not on file selection or operation updates. Terms stay stable while presenting. Compact vocabulary row increases space for the main diagram. Existing detailed study notes and learning examples unchanged. Other scroll sequences left intact for now. Browser assertions cover single allocation scene, all exact mappings, moving packets and stable keywords/title.

## Explicit chapter introductions and original shop scene
Added four distinct concepts: Block storage, File storage, Object storage, and Our online shop starts with 100 products. Each chapter opens with a simple definition and a concrete visual representation before its technical mechanics. Restored the original conversation's five colored product illustrations, filenames, 100 products, NFS path and animated connection. The following growth simulation uses one page with the existing three scale controls (no duplicated pages). File storage can scale; the object chapter motivates a different access interface, not an NFS capacity limit. 33 canonical stages, 42 scroll sections. Three concise technical keywords per page; detailed definitions also in study notes. Existing saved profiles may need the four new concepts enabled. No main modifications. Source checks and exact source readback; browser verification pending.

## Two-client server allocation demonstration
The server scene now traces invoice.pdf (blue, block 3) and photo.jpg (purple, block 5) over distinct request, filesystem and disk routes. On scroll entry the first pair of requests moves to the server, the server assigns two distinct free blocks, then both writes arrive and their cells fill. After completion a continuous shared packet stream illustrates the two data paths (not repeated allocations). Replay and Reset on the same page. One illustrative block per file, not actual file size or ext4 allocation policy. The following NFS scene is unchanged. Keywords remain stable. Dedicated state, exact endpoint and motion assertions added to browser QA. No new pages or main changes.
