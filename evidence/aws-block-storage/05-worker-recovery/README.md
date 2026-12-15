# Worker restart

Worker 1 runs fio while Worker 3 restarts. 4 KiB, QD8, 720 seconds configured. Random write, random read and 70/30 mixed cases each have one whole-job report per backend.

[Presentation slide](../../../drafts/aws-experiments.html#5/3) · [fio job templates](../../../data/aws-fio/README.md)

| File | Content |
| --- | --- |
| [performance.csv](performance.csv) | 8 individual operation rows; 8 summary rows; IOPS, MiB/s, bytes and runtime |
| [latency.csv](latency.csv) | Same operation rows; P50 and P99 completion latency (ms) |
| [fio-trials.csv](fio-trials.csv) | 6 original report references, SHA-256, fio version and matching job templates |
| [job-settings.csv](job-settings.csv) | Recorded settings; original experiment record links |

Use the exact `condition`, `backend`, `operation` and `scope` when filtering. `report_number` is an index sorted by archived report filename, not a measured chronological repetition. Mixed reports contain read and write operation rows; do not count them as separate trials. The raw JSON links require private repository access. Job templates reconstruct recorded settings, not the complete executed orchestration. Use only a disposable test volume.

Whole-run fio results include failure and recovery. They are not healthy performance or downtime measurements. Write-only health timing is incomplete and is excluded from recovery-time comparisons. See [health-check timing](health-checks.csv).
