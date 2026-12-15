# Parallel small writes

4 KiB random writes, QD1, 2, 4, 8, 16 and 32. 512 MiB file; 60 seconds configured. QD1 has two separate sets of three runs; the other depths have six runs per backend.

[Presentation slide](../../../drafts/aws-experiments.html#2/3) · [fio job templates](../../../data/aws-fio/README.md)

| File | Content |
| --- | --- |
| [performance.csv](performance.csv) | 72 individual operation rows; 14 summary rows; IOPS, MiB/s, bytes and runtime |
| [latency.csv](latency.csv) | Same operation rows; P50 and P99 completion latency (ms) |
| [fio-trials.csv](fio-trials.csv) | 72 original report references, SHA-256, fio version and matching job templates |
| [job-settings.csv](job-settings.csv) | Recorded settings; original experiment record links |

Use the exact `condition`, `backend`, `operation` and `scope` when filtering. `report_number` is an index sorted by archived report filename, not a measured chronological repetition. Mixed reports contain read and write operation rows; do not count them as separate trials. The raw JSON links require private repository access. Job templates reconstruct recorded settings, not the complete executed orchestration. Use only a disposable test volume.

QD16 is reused from the write-size chapter, not an independent experiment. Compare the same depth and round.
