# Large random writes

32, 64, 128 and 256 KiB random writes at QD16. 512 MiB file; 60 seconds configured; six runs per backend and condition. The two 64 KiB campaigns remain separate.

[Presentation slide](../../../../drafts/aws-experiments.html#1/8) · [fio job templates](../../../../data/aws-fio/README.md)

| File | Content |
| --- | --- |
| [performance.csv](performance.csv) | 60 individual operation rows; 10 summary rows; IOPS, MiB/s, bytes and runtime |
| [latency.csv](latency.csv) | Same operation rows; P50 and P99 completion latency (ms) |
| [fio-trials.csv](fio-trials.csv) | 60 original report references, SHA-256, fio version and matching job templates |
| [job-settings.csv](job-settings.csv) | Recorded settings; original experiment record links |

Use the exact `condition`, `backend`, `operation` and `scope` when filtering. `report_number` is an index sorted by archived report filename, not a measured chronological repetition. Mixed reports contain read and write operation rows; do not count them as separate trials. The raw JSON links require private repository access. Job templates reconstruct recorded settings, not the complete executed orchestration. Use only a disposable test volume.

Each backend's condition summary is a median of six job-level values.
