# Slide registry
Snapshot: 2026-12-11. This is a human-readable navigation/handover index. Runtime authority remains scripts/chapters.js and the current profile/catalog code on each branch. Verify a path and ref before use.

## Main catalog (verified from scripts/chapters.js on main)
| Topic ID | Registered path |
|---|---|
| k8s-pv-pvc-sc | slides/kubernetes/pv-pvc-sc.html |
| write | slides/longhorn/write-operation.html |
| thin | slides/longhorn/thin-provisioning.html |
| engine | slides/longhorn/engine-architecture.html |
| read | slides/longhorn/read-operation.html |
| latency | slides/longhorn/write-latency.html |
| failure | slides/longhorn/replica-failure.html |
| control-data | slides/longhorn/control-data.html |
| ceph-architecture | slides/ceph/architecture.html |
| ceph-placement | slides/ceph/placement.html |
| network-ring-buffer | slides/networking/ring-buffer.html |
| storage-types | slides/storage/types.html |

Main also has builder.html. Registered does not mean visually approved. AWS, S3, MinIO and multi-cluster have empty chapter entries in the inspected catalog.

## Draft and review entry points
| Branch | Verified file | Status |
|---|---|---|
| review/longhorn-intro-18-slides | drafts/ceph-beginner-deck.html | Current Ceph draft; visual QA pending |
| review/longhorn-intro-18-slides | drafts/longhorn-architecture-intro.html | Standalone Longhorn draft; approval not verified |
| review/longhorn-intro-18-slides | builder.html | Builder entry point |
| review/pv-pvc-sc-lesson | slides/kubernetes/pv-pvc-scroll.html | Scroll lesson file exists |
| review/networking-ring-buffer | slides/networking/ring-buffer.html | Review file exists |
| review/ceph-architecture-lesson | slides/ceph/architecture.html | Review file exists |
| review/storage-types-lesson | scripts/chapters.js | Registers slides/storage/types.html; inspect current lesson |

Other observed review branches include review/presentation-builder, review/storage-types-dynamic, review/storage-types-foundations, review/storage-files-cinematic, review/storage-growth-cinematic, review/storage-remote-cinematic and review/longhorn-local-disk-camera. Inspect their content before choosing them.

## Ceph standalone draft section IDs
1. ceph-overview-chapter
2. meet-ceph
3. ceph-osd
4. slide-ceph-architecture
5. slide-acting-set-246
6. ceph-pg-chapter
7. ceph-crush-chapter

### Slide 04 internal scene IDs
| Visible teaching step | Scene ID |
|---|---|
| 1 — Application overview | ceph-client |
| 2 — Inside worker | ceph-client-step-2 |
| 3 — Write through Linux | ceph-client-step-3 |
| 4 — Object explorer | ceph-client-object-explorer |
| 5 — Block-to-object translation | ceph-client-step-4 |
| 6 — Cluster map and CRUSH | ceph-client-step-5 |
| 7 — Direct write | ceph-client-step-6 |
| 8 — Read response | ceph-client-step-7 |
| Optional recap | ceph-client-step-8 |

Local preview: http://localhost:8082/drafts/ceph-beginner-deck.html#/slide-ceph-architecture ; Longhorn: http://localhost:8082/drafts/longhorn-architecture-intro.html ; builder: http://localhost:8082/builder.html . These require a running local server on the corresponding checkout; browser rendering and deep-link navigation must be tested, not assumed.
