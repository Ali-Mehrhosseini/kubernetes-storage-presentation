# Storage interfaces — source coverage and review gate

Source: the immediately preceding learning conversation, “block, file and object storage” (8 December 2026). No private project evidence, external technical claims or measured benchmark data are added. SVG layout is reconstructed, not a pixel-identical export.

| Source section | Teaching stages | Preserved visual/state |
|---|---|---|
| Introduction | 1 | 16 numbered blocks; Root, Docs, Photos; objects A/B/C with key and data |
| Block storage | 2–3 | PostgreSQL → ext4/XFS → /dev/sdb → eight numbered blocks, block 3 highlighted; six application rows and technologies |
| File storage | 4–5 | Three worker/application clients, NFS, /shared, report.pdf, photo.jpg, data.csv; six application rows and technologies |
| Object storage | 6–7 | Web application, PUT/GET, my-storage bucket, photo.jpg 2 MB, video.mp4 800 MB, backup.zip 5 GB, metadata; seven application rows and technologies |
| Interactive comparison | 8 | Block/File/Object selectors, eight cells A–H, D→D′; single-cell update for block/file, whole-object highlight for object; Update and Reset |
| Online shop | 9 | Order #1042, PostgreSQL/EBS, staff documents/EFS, media/S3 |
| Comparison | 10 | Seven comparison rows |
| Kubernetes | 11 | Longhorn, Ceph RBD, CephFS, Ceph RGW, MinIO; RWX via NFS |
| Quiz | 12 | Three original questions, A/B/C choices, correct/incorrect rationale, next/restart |
| Rule | 13 | Database disk, shared directory, independent images/videos/backups |

## Design
Reuse Reveal.js 5.1.0, shared shell, layout, connector and measured-label rendering, fragment-synchronized stage controls, theme and presenter. No new dependency. Discrete demo changes on explicit user action; no invented continuous traffic.

## QA status
Readback of three implementation files succeeded. JavaScript executed against a stubbed architecture API: 37 assertions passed covering all 13 render functions, eight-cell counts, D′, one-vs-eight highlighted cells, mode reset, quiz answers and cycling, page/catalog registration. This is model-level verification only.

Actual browser rendering, screenshot comparison, geometry/overflow audit, presenter iframe, real shared renderer, reduced motion, keyboard/touch, focus/settings, zoom/fullscreen, viewport and previous-slide regressions are not yet verified. Existing catalog references may require a cache-version bump before live rollout. Keep this branch as a draft pending rendered QA. Do not merge based on model assertions alone.
