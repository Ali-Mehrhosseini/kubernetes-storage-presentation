# AWS Ceph RGW and MinIO benchmark results

These are the measured results from the AWS S3 benchmark with Warp 1.8.2. The campaign recorded 84 performance trials, 42 per backend, plus 10 completed capacity trials.

| Download | What it contains |
| --- | --- |
| [Performance CSV](performance.csv) | Trial-level and summary throughput, request rates, object sizes, concurrency and workload mix |
| [Latency CSV](latency.csv) | Per-operation mean, median, P95 and P99 in milliseconds |
| [Resource usage CSV](resource-usage.csv) | CPU, memory, disk, network and sampling coverage by generic node role |
| [Capacity CSV](capacity.csv) | Payload sizes, allocation and reclamation observations |

Use the `level` column to select individual trials or condition summaries. There were three repeats per performance condition. Two planned MinIO capacity trials are missing. Ceph raw allocation and MinIO filesystem allocation use different measures, so the capacity table does not establish a direct efficiency ranking.

The CSVs omit deployment identifiers, internal evidence paths and absolute trial timestamps. The [private evidence archive](https://github.com/Ali-Mehrhosseini/kubernetes-storage-knowledge/tree/1d25eef28958578d7158343ddf8c91cacabd7361/evidence/aws-object-storage-warp) provides request-level Warp traces and file checksums for readers with repository access.
