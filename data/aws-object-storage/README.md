# AWS Ceph RGW and MinIO benchmark data

This dataset compares **Ceph Object Gateway (RGW)** and **MinIO** as S3-compatible object stores on AWS. We used **Warp 1.8.2** to upload objects (`PUT`), download objects (`GET`), and run mixed workloads. The dataset includes **84 performance trials** (42 per backend) and **10 completed capacity trials**.

## Which file should I open?

| CSV | Question it answers | Columns to start with |
| --- | --- | --- |
| [Performance](performance.csv) | How much data did each system transfer, and how many requests did it complete per second? | `size` is the object size. `concurrency` is the configured number of requests that can run at once. `mib_s` is throughput in MiB/s. `requests_s` is requests per second. The workload and read/write mix are recorded alongside them. |
| [Latency](latency.csv) | How long did individual uploads and downloads take, including the slowest requests? | `operation` separates PUT from GET, including within mixed workloads. `median_ms` is the middle request time. `p95_ms` and `p99_ms` are the times within which 95% and 99% of requests finished in a trial. |
| [Resource usage](resource-usage.csv) | How much CPU, memory, disk, and network activity did each workload produce? | `node` identifies the benchmark client, control plane, individual storage workers, or the `storage-workers` roll-up. Start with `cpu_mean_pct`, `memory_mean_mib`, `disk_write_mib_s`, and `coverage_fraction`. Coverage of `0.80` means telemetry covered 80% of the measured request window. |
| [Capacity](capacity.csv) | How much space did the test objects occupy, and how much was released after deletion? | `payload_bytes` is the size of the uploaded data. Compare `allocated_delta_bytes` after upload and `released_after_cleanup_bytes` after deletion. `allocation_metric` describes what each backend measured. |

## How to compare the two systems

1. Filter `condition` to the same workload for both backends. For example, `size-64kib-put` tests 64 KiB uploads, and `concurrency-8-get` tests downloads with concurrency set to eight.
2. Use `level = condition_summary` for one summary per condition and backend. Open `level = trial` to see individual measurements. `repetition` identifies the run, and `n` is the number of runs behind a summary. Columns ending in `_min`, `_max`, and `_sd` describe variation across runs. A summary P99 averages the per-trial P99 values.
3. For a worked example, open the Performance CSV and select the summaries for `size-64kib-put`. In `mib_s`, Ceph RGW averaged **8.74 MiB/s** and MinIO averaged **2.30 MiB/s**, with three runs each.

The capacity tests used two sets of objects. The small set was **8,192 × 64 KiB** and the large set was **512 × 16 MiB**. Two planned MinIO capacity runs are missing. Ceph reports raw allocation and MinIO reports filesystem usage, so compare how each system allocated and reclaimed space without using those values to rank their physical storage efficiency.

The CSVs omit deployment identifiers, internal evidence paths, and absolute trial timestamps. The [private evidence archive](https://github.com/Ali-Mehrhosseini/kubernetes-storage-knowledge/tree/1d25eef28958578d7158343ddf8c91cacabd7361/evidence/aws-object-storage-warp) holds request-level Warp traces and file checksums for readers with repository access.
