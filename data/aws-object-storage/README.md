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

#### Throughput examples

These are three-trial means from `mib_s`, in MiB/s.

| Workload | Ceph RGW | MinIO |
| --- | ---: | ---: |
| 64 KiB uploads, concurrency 1 | 8.74 | 2.30 |
| 16 MiB uploads, concurrency 1 | 120.18 | 186.52 |
| 16 MiB downloads, concurrency 32 | 444.50 | 679.20 |
| 1 MiB mixed requests, 90% GET target | 538.49 | 616.73 |
| 1 MiB mixed requests, 90% PUT target | 256.05 | 163.78 |

For a single run, choose `level = trial`. In `size-64kib-put`, Ceph RGW repetition 1 completed **4,222 uploads**, transferred **276,692,992 bytes**, and averaged **8.80 MiB/s** over about **30 seconds**.

### Latency

This file records the mean, median, P95, and P99 request times in milliseconds. There are **96 trial-level rows** because a mixed trial contributes separate GET and PUT rows. Use `operation` to choose which request type to compare. [Download the latency data](latency.csv).

#### Latency examples

Use `condition` and `operation` together. The table shows `median_ms` and `p99_ms`, each averaged over three trials. Lower values mean requests finished sooner.

| Workload and operation | Ceph RGW median (ms) | Ceph RGW P99 (ms) | MinIO median (ms) | MinIO P99 (ms) |
| --- | ---: | ---: | ---: | ---: |
| 64 KiB upload | 6.79 | 11.06 | 7.88 | 324.31 |
| 64 KiB download | 2.32 | 5.18 | 1.82 | 3.84 |
| 16 MiB upload, concurrency 1 | 120.17 | 203.14 | 85.21 | 98.57 |
| 16 MiB download, concurrency 32 | 913.75 | 3,734.76 | 691.98 | 2,245.01 |
| GET requests in the write-heavy mix | 10.24 | 31.13 | 15.65 | 44.59 |
| PUT requests in the write-heavy mix | 31.19 | 68.10 | 49.95 | 98.57 |

For 64 KiB uploads, the typical request took about 7–8 ms in both systems. The P99 values show a much wider gap among the slowest requests. The CSV also records the mean, P95, and request count for each operation.

### Resource usage

Each performance trial has rows for the benchmark client, the control plane, the four storage workers, and a `storage-workers` roll-up. The table records CPU, host memory, disk reads and writes, network traffic, and how much of the request window was sampled. [Download the resource usage data](resource-usage.csv).

#### Resource usage example

Filter to `condition = concurrency-8-put`, `node = storage-workers`, and `level = condition_summary` for 16 MiB uploads at concurrency 8. Each value summarizes three runs across the storage workers.

| Measurement | CSV column | Ceph RGW | MinIO |
| --- | --- | ---: | ---: |
| Mean CPU utilization | `cpu_mean_pct` | 54.3% | 27.2% |
| Mean host memory used (MiB) | `memory_mean_mib` | 9,392 | 4,113 |
| Disk writes (MiB/s) | `disk_write_mib_s` | 504.93 | 506.34 |
| Network received (MiB/s) | `network_rx_mib_s` | 832.29 | 632.96 |
| Network sent (MiB/s) | `network_tx_mib_s` | 578.59 | 380.72 |
| Portion of request window sampled | `coverage_fraction` | 81.6% | 92.8% |

Use a worker name such as `worker-1` for per-node measurements. Check `coverage_fraction` before comparing resource use, since the samples can cover different portions of the request window.

### Capacity

This file records object counts, uploaded payload bytes, storage allocation after upload, and space released after cleanup. The small test used **8,192 × 64 KiB** objects (512 MiB). The large test used **512 × 16 MiB** objects (8 GiB). [Download the capacity data](capacity.csv).

#### Capacity examples

The table shows the mean change in reported allocation after upload and the mean amount released after cleanup. The CSV stores the values in bytes. Here they are converted to GiB.

| Object set | Backend | Completed trials | Payload (GiB) | Allocated after upload (GiB) | Released after cleanup (GiB) |
| --- | --- | ---: | ---: | ---: | ---: |
| 8,192 × 64 KiB | Ceph RGW | 3 | 0.50 | 1.14 | 0.75 |
| 8,192 × 64 KiB | MinIO | 2 | 0.50 | 1.25 | 0.12 |
| 512 × 16 MiB | Ceph RGW | 3 | 8.00 | 16.10 | 15.89 |
| 512 × 16 MiB | MinIO | 2 | 8.00 | 15.47 | 16.03 |

Use `object_count` and `object_bytes` to identify what was uploaded, `all_objects_verified` to check the run’s object verification, and `residual_bytes` to see what the measurement reported after cleanup. Ceph reports raw allocation and MinIO reports filesystem usage. Treat these as separate measurements of each backend’s behavior. Cleanup can release more than the measured upload increase when the storage baseline shifts. Two planned MinIO capacity runs are missing.

The CSVs omit deployment identifiers, internal evidence paths, and absolute trial timestamps. The [private evidence archive](https://github.com/Ali-Mehrhosseini/kubernetes-storage-knowledge/tree/1d25eef28958578d7158343ddf8c91cacabd7361/evidence/aws-object-storage-warp) holds request-level Warp traces and file checksums for readers with repository access.
