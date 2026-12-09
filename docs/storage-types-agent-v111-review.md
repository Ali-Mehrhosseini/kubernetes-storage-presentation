# Independent agent v1.11.0 test — block, file and object storage
Base: main 65fba2e153092462bce4a58f94234aaba6691e15. Existing review/storage-types-lesson is older; preserve current main's lesson and controls. Source: scripts/lessons/storage-types.js at base. All 13 stage titles, notes, teaching tables, examples, values, controls, action handlers, quiz and initial states are retained exactly (programmatic equality check). No benchmark data. No change to other topics or shared navigation. No private research evidence used.

Design alternatives: a generic three-column overview alone cannot teach how the access interfaces differ; a single continuous scroll deck would duplicate the existing builder/profile architecture and impair comparison. Retain the established Reveal step navigation; use progressive user-selected state simulations for mechanisms and stable side-by-side visuals for comparison. No extra plugin necessary. Reuse shared Longhorn-style measured labels and continuous connector packets. Use tangible representations: numbered blocks, a shared directory with named files, independent keyed objects. Keep static tables and quiz where they convey knowledge better than animation.

Source-to-stage coverage:
1 three interfaces: enlarged disk grid, folders, object keys; static structure.
2 block: horizontal database → filesystem → disk; block 3 highlight, original write/reset.
3 block applications: unchanged table.
4 file: three clients, distinct routes to NFS server, shared directory and report; original application selector.
5 file applications: unchanged table.
6 object: PUT/GET directions, photo.jpg 2 MB, video.mp4 800 MB, backup.zip 5 GB; original controls.
7 object applications: unchanged table.
8 comparison: same eight A–H values, original selectable mode/update/reset, before/after visible together, D → D′; single-cell scope for block/file, whole-object scope for conventional PUT, finite effect not endless traffic.
9 order #1042: three selectable workload paths, actual storage visuals, original AWS EBS/EFS/S3 mapping; numbered records and invoice/media shapes are derived illustrative representations, not new measured data.
10–13 comparison, Kubernetes mappings, quiz and mnemonic unchanged.

Technical qualification: block/file operations are logical examples, not exact physical disk write counts. Conventional S3 PutObject transfers a complete object; do not generalize to every object API or special bucket feature. Official verification: https://docs.aws.amazon.com/AmazonS3/latest/API/API_PutObject.html ; https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/Storage.html . Preserve source wording.

QA: source-data equality, all 13 stage model renders, exact controls, A–H update-scope checks passed. Existing Playwright test enhanced to sample actual packet positions and capture each comparison mode. Browser workflow on review branch; actual visual inspection and full browser pass required before publication. No main edits or merge.