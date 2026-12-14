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
## What was measured in each file?

### Performance

The campaign measured **14 workloads per backend**, with three runs per workload. [Download the performance data](performance.csv).

| Test | What changed | What the CSV records |
| --- | --- | --- |
| Object size | Separate uploads and downloads of 64 KiB, 1 MiB, 16 MiB, and 128 MiB objects at concurrency 1 | Object size, completed requests, bytes transferred, elapsed time, MiB/s, and requests per second |
| Concurrency | Separate uploads and downloads of 16 MiB objects at concurrency 1, 8, and 32. The concurrency-1 results are the 16 MiB rows from the object-size test. | The same throughput and request-rate measurements at each concurrency |
| Mixed requests | 1 MiB objects at concurrency 8. The read-heavy workload targeted 90% GET and 10% PUT. The write-heavy workload targeted 10% GET and 90% PUT. | Target mix, actual GET and PUT counts, bytes transferred, and combined throughput |

**Example from one trial.** In `size-64kib-put`, Ceph RGW repetition 1 completed **4,222 uploads**, transferred **276,692,992 bytes**, and averaged **8.80 MiB/s** over about **30 seconds**. For the same workload, the three-trial summaries are **8.74 MiB/s** for Ceph RGW and **2.30 MiB/s** for MinIO.

### Latency

This file records the mean, median, P95, and P99 request times in milliseconds. There are **96 trial-level rows** because a mixed trial contributes separate GET and PUT rows. Use `operation` to choose which request type to compare. [Download the latency data](latency.csv).

**Example from the same 64 KiB upload workload.** The three-trial average of per-trial medians was **6.79 ms** for Ceph RGW and **7.88 ms** for MinIO. The average of per-trial P99 values was **11.06 ms** and **324.31 ms**, respectively. The medians describe typical requests, while P99 shows the slow end of the distribution.

### Resource usage

Each performance trial has rows for the benchmark client, the control plane, the four storage workers, and a `storage-workers` roll-up. The table records CPU, host memory, disk reads and writes, network traffic, and how much of the request window was sampled. [Download the resource usage data](resource-usage.csv).

**Example from 16 MiB uploads at concurrency 8.** On the `storage-workers` summary rows, mean CPU was **54.3%** for Ceph RGW and **27.2%** for MinIO. Telemetry covered about **82%** and **93%** of their respective request windows.

### Capacity

This file records object counts, uploaded payload bytes, storage allocation after upload, and space released after cleanup. The small test used **8,192 × 64 KiB** objects (512 MiB). The large test used **512 × 16 MiB** objects (8 GiB). [Download the capacity data](capacity.csv).

**Example from Ceph RGW’s first large trial.** The **8 GiB** payload increased reported raw allocation by **16.10 GiB**. Cleanup released **15.90 GiB**. Ceph reports raw allocation and MinIO reports filesystem usage, so use `allocation_metric` to see what each value represents before comparing it. Two planned MinIO capacity runs are missing.

The CSVs omit deployment identifiers, internal evidence paths, and absolute trial timestamps. The [private evidence archive](https://github.com/Ali-Mehrhosseini/kubernetes-storage-knowledge/tree/1d25eef28958578d7158343ddf8c91cacabd7361/evidence/aws-object-storage-warp) holds request-level Warp traces and file checksums for readers with repository access.
