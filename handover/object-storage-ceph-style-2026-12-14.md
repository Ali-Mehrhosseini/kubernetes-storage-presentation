# Object storage architecture — Ceph reference style
Date: 2026-12-14. Sequential object-storage lane.
Status: source checked; integrated into preview; visual approval pending.
Branch: review/longhorn-intro-18-slides
Starting head: 7e7e6f70e89062c162671dd8634c6a8a2b5f93e1
Implementation: 4a9716382baa19011dea80b0e7510ffb5b4290f7
Changed file: drafts/object-storage-experiments.html
Preview: http://localhost:8082/drafts/object-storage-experiments.html#/0/0

## Owner design direction
Match the prior Ceph complete-trip slide: tall pale worker cards, official Kubernetes node icons, meaningful component boundaries, distinct disk areas, consistent geometry, and a single clear operational path. Do not copy its RBD topology into object storage.
## Changes
Common hardware, Ceph and MinIO teaching scenes now share four tall workers. Ceph RGW and OSD are separate visible components; MinIO server is one service per worker. Disk labels use actual 100 GiB gp3, BlueStore/ext4 by backend. Verified existing official Kubernetes and Ceph assets; no MinIO asset at the tested path, so generic server glyph used. S3 ingress uses an explicitly illustrative route from Warp through Service into Worker 2's endpoint, with a persistent line, animated S3 token and endpoint border response. Control plane and Ceph MON/MGR are shown separately from the request path; no unsupported placement or timing claims. Common scene is static. Retain all hardware specs, five opening steps, all other teaching content, newer statistical plot styles, and legacy route. No change to main or private evidence repository.
## QA
Read all seven permanent knowledge files; inspected latest preview head, actual renderer and Ceph reference source; verified local node/Ceph icon files exist. Executed renderer for all three variants, asserted four worker cards, four disk cards, four Ceph OSD components only in Ceph, four endpoint count, hardware labels and control plane. Verified architecture callers, legacy selector, unchanged statistical CSS and committed blob 615acc6520cef93af0714bcfd489d00cdc06d267. Source checks only. Browser access failed in preceding iteration; no rendered measurement, syntax parser or loop/pause QA was performed here. Standalone draft uses its existing direct SVG renderer, not the shared StorageArchitecture layout API. Verify rendered font/label bounds, packet and gutter clearance, reduced motion and navigation on owner's local preview; do not claim release QA. Main untouched.
## Lesson
When owner requests visual parity with a previous teaching scene, reuse its visual grammar and assets rather than inventing generic hardware icons and shallow cards. Separate gateway, storage process and disk when source topology warrants it; never mistake illustrative S3 ingress for the actual backend shard write trace.
