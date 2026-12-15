# Multiple application pods

Mixed 70/30 workload, 4 KiB, QD8 per pod, independent 1 GiB RWO PVCs. One-pod baselines and four pods on one worker are retained; spread layout is 2+1+1 on three workers.

[Presentation slide](../../../drafts/aws-experiments.html#4/3) · [fio job templates](../../../data/aws-fio/README.md)

| File | Content |
| --- | --- |
| [performance.csv](performance.csv) | 72 individual operation rows; 24 summary rows; IOPS, MiB/s, bytes and runtime |
| [latency.csv](latency.csv) | Same operation rows; P50 and P99 completion latency (ms) |
| [fio-trials.csv](fio-trials.csv) | 36 original report references, SHA-256, fio version and matching job templates |
| [job-settings.csv](job-settings.csv) | Recorded settings; original experiment record links |

Use the exact `condition`, `backend`, `operation` and `scope` when filtering. `report_number` is an index sorted by archived report filename, not a measured chronological repetition. Mixed reports contain read and write operation rows; do not count them as separate trials. The raw JSON links require private repository access. Job templates reconstruct recorded settings, not the complete executed orchestration. Use only a disposable test volume.

One-worker first/reverse-order campaigns and spread rounds are separate. For placement summaries, IOPS and MiB/s sum concurrent pod rates per operation. P99 is the maximum individual-pod P99, not a pooled latency percentile. No aggregate P50 is supplied. The slide uses first four-pod layout runs.
