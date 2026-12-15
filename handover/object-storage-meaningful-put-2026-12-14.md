# Meaningful PUT animation — 2026-12-14
Status: source checked on isolated review branch; not integrated into shared preview.
Owner decision: moving S3 token alone is not meaningful. Animate changes in payload and disk state, and distinguish protection from ingress.
Branch: review/object-storage-meaningful-put
Base: e554c574f03c0851dff59baedf7bbfd8875df90f
Implementation: 87a315e0e90521c8dcf82d3bd56345abe0ac40a1
Changed: drafts/object-storage-experiments.html
Concurrency: write to shared preview rejected (409) while the same HTML was updated by the plot task. Stopped shared writes; isolated from new head which contains the measured line plots. Do not integrate until the single editing owner coordinates.
Changes: preserve common overview, five opening steps, all workers/disks and statistical plots. Ceph and MinIO scenes animate object A through one endpoint, show EC 2+2 logical phase, switch four disk slots from waiting to D1/D2/P1/P2 stored, reverse S3 route during successful response, and show client completion. 14-second illustrative loop. No assertion of physical shard rank, exact protocol ordering or quorum. Ceph data pool encodes, not RGW. Healthy example shows four stored shards; not a minimum completion requirement. Reduced motion shows completed static state. Existing direct SVG renderer retained.
References: https://docs.ceph.com/en/tentacle/rados/operations/erasure-code/ and https://docs.min.io/aistor/operations/core-concepts/erasure-coding/ (general mechanism only, not experiment evidence).
QA: read seven project files; re-read actual preview source; executed three renderer variants and checked four workers, four disks, zero/four/four shard labels and zero/four/four phases/packets. Parsed one inline script using Function constructor; verified statistical CSS unchanged and saved blob 314008a5ccdce978fb68d926965ee974074e2327. No browser/render QA, timing or geometry inspection. Logical disk changes are simultaneous, not simulated physical network transfers. Verify loop, phase states, text bounds, arrowhead clearance and reduced motion locally.
Separate local preview: use a distinct Git worktree of review/object-storage-meaningful-put, serve its root on port 8083, open http://localhost:8083/drafts/object-storage-experiments.html#/0/1 . Server not started here. Do not modify auto-synced port 8082 checkout. Main not touched.
