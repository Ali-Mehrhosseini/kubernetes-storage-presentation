# Mixed reads and writes

70% random reads and 30% random writes target; 4 KiB, QD8, one volume, 512 MiB file, 60 seconds configured, six runs per backend.

[Presentation slide](../../../drafts/aws-experiments.html#3/3) · [fio job templates](../../../data/aws-fio/README.md)

| File | Content |
| --- | --- |
| [performance.csv](performance.csv) | 24 individual operation rows; 4 summary rows; IOPS, MiB/s, bytes and runtime |
| [latency.csv](latency.csv) | Same operation rows; P50 and P99 completion latency (ms) |
| [fio-trials.csv](fio-trials.csv) | 12 original report references, SHA-256, fio version and matching job templates |
| [job-settings.csv](job-settings.csv) | Recorded settings; original experiment record links |

Use the exact `condition`, `backend`, `operation` and `scope` when filtering. `report_number` is an index sorted by archived report filename, not a measured chronological repetition. Mixed reports contain read and write operation rows; do not count them as separate trials. The raw JSON links require private repository access. Job templates reconstruct recorded settings, not the complete executed orchestration. Use only a disposable test volume.

Read and write measurements are separate operations from the same reports. [Latency slide](../../../drafts/aws-experiments.html#3/5). P99 summaries are medians of individual run P99 values, not pooled percentiles.
