# Warp benchmark introduction — 2026-12-14
Owner requested another page near the beginning that explains Warp and how tests were performed. Inserted one teaching step after common infrastructure (first section, step 2), before backend detail and existing PUT/GET lessons. Eight section names unchanged; subsequent steps in first section shift by one. No deletions.
Implementation: 733ac890ba2fb228f3757bdabc0ee94df4b995c3
Base: c570abb9d92412883c9bb0b70742c8ea11b11bda
Branch: review/longhorn-intro-18-slides
Changed: drafts/object-storage-experiments.html only.
Preview: http://localhost:8082/drafts/object-storage-experiments.html#/0/1
Content: Warp 1.8.2 as dedicated S3 workload generator, private HTTP request/response, separate Ceph RGW and MinIO deployments; parameter selection, 30-second scheduled duration, actual measured time, 14 distinct workloads × 3 repetitions × 2 backends = 84 performance trials. Actual Ceph 64 KiB PUT trial 1: 4,222 successful uploads, 263.875 MiB, 30.001718044 seconds, 8.795329641 MiB/s. GET prefill excluded; capacity trials separate; host telemetry separate from Warp. Illustrative looping request and response, static reduced-motion paths.
QA: read all seven permanent knowledge files and actual preview; verified trial count and example against public CSV and README; recalculated bytes/time and request size; parsed inline JS; executed new renderer and asserted evidence labels; STAT_DATA unchanged; verified stored blob. No rendered browser QA or local auto-sync verification. Existing direct SVG layout retained; separate meaningful PUT branch remains unintegrated. Main untouched. 
Decision: use one real benchmark run to introduce throughput before the audience sees comparison plots, rather than only explaining tool capabilities.