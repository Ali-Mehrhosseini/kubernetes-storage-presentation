# AWS block-storage experiment evidence

**Ceph RBD versus Longhorn · fio 3.36 · AWS Ireland**

Start with the presentation question you want to verify. Each measured-workload folder contains sanitized trial and condition-summary CSVs, recorded fio job settings, and checksum-linked original JSON references. The existing [canonical fio archive index](../../data/aws-fio/README.md) and [legacy chart data](../../data/aws-experiments-results.csv) remain unchanged.

| Presentation topic | Evidence |
| --- | --- |
| 1. Write size and access pattern | [Small, large and sequential writes](01-write-size/) |
| 2. Queue depth | [Parallel small writes](02-queue-depth/) |
| 3. Mixed I/O and latency | [Mixed workloads](03-mixed-workloads/) |
| 4. Pod placement | [Multiple independent PVCs](04-pod-placement/) |
| 5. Worker restart | [Recovery and whole-run fio evidence](05-worker-recovery/) |
| Methodology | [fio commands and job templates](06-methodology/) |
| Final decision | [Four representative workloads](07-workload-decision/) |

## How to read the data

- Open performance.csv for IOPS and MiB/s; latency.csv for completion P50/P99 in ms. Select `level=trial` for individual report-operation rows; `level=condition_summary` for recorded medians or concurrent-pod aggregates. Check `method`, `scope`, and `n` before comparing. P99 in ordinary single-volume tests is the median of per-run P99 values, not a pooled percentile.
- Open fio-trials.csv to identify original report SHA-256, then follow its original JSON link (private access required). The report number is a filename-sorted index, not a verified chronological trial order. Mixed workloads contribute separate read and write rows from the same report. Placement aggregates sum concurrent pod rates and use maximum individual P99; recovery health checks are not downtime.
- Open job-settings.csv for recorded options, job template names relative to [data/aws-fio](../../data/aws-fio/) and the source experiment record. Existing .fio templates are reconstructed from reported settings. Use a disposable benchmark PVC only.

## Example: verify 4 KiB random writes at QD8

Open [queue depth performance](02-queue-depth/performance.csv), filter `condition=4k-qd8`, `operation=write`, and `level=condition_summary`. The two six-run medians are 1,444.276028 IOPS for Ceph RBD and 2,688.727043 IOPS for Longhorn. [Latency](02-queue-depth/latency.csv) records the same condition's P99. [Original report references](02-queue-depth/fio-trials.csv) identify each report by hash. [Recorded job](../../data/aws-fio/jobs/randwrite-4k-qd8-60s.fio) reconstructs the JSON job options; see the [methodology](06-methodology/) for invocation details.

**Access and coverage:** 222 distinct selected report hashes and 66 verified source aggregate rows underpin these presentation-aligned views; conditions reused by several chapters are not independent repeats. The wider [371-file original archive index](../../data/aws-fio/raw-files.csv) includes preparation files and other recovered tests. Raw private reports and logs are not republished here. Original evidence, checksums and access controls remain unchanged.
