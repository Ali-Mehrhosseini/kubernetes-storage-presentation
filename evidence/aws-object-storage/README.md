# AWS object-storage experiment evidence

Ceph RGW versus MinIO · Warp 1.8.2 · AWS Ireland · 84 verified performance trials (14 workloads × 2 backends × 3 repetitions), plus 10 completed capacity trials.

Start with the presentation question you want to verify. Each measured-workload folder contains actual selected trial and summary CSV rows, a methodology note, and the original Warp trace lookup. The existing [canonical dataset](../../data/aws-object-storage/README.md) remains unchanged. Reused workload conditions (e.g. 16 MiB at C1) appear in multiple views but are not new independent trials.

| Presentation topic | Evidence |
|---|---|
| Object size | [01-object-size](01-object-size/) |
| Concurrency | [02-concurrency](02-concurrency/) |
| Latency | [03-latency](03-latency/) |
| Mixed workloads | [04-mixed-workloads](04-mixed-workloads/) |
| Resource usage | [05-resource-usage](05-resource-usage/) |
| Capacity and cleanup (supplementary) | [06-capacity-and-cleanup](06-capacity-and-cleanup/) |
| Methodology and validation | [07-methodology-and-validation](07-methodology-and-validation/) |
| Final workload decision | [08-workload-decision](08-workload-decision/) |

## Example: find the real evidence for small-object uploads

Open [small-object-uploads](01-object-size/small-object-uploads/), then [performance.csv](01-object-size/small-object-uploads/performance.csv). Filter `level=trial`, select size and backend, and inspect repetitions 1–3. The [Warp trace index](01-object-size/small-object-uploads/warp-trials.csv) provides SHA-256 values to locate the exact request-level trace in the [private manifest](https://github.com/Ali-Mehrhosseini/kubernetes-storage-knowledge/blob/1d25eef28958578d7158343ddf8c91cacabd7361/evidence/aws-object-storage-warp/MANIFEST.csv). Latency and resource CSVs for the same runs are in that folder too.

**Access:** public CSVs are sanitized trial-level measurements, not raw request traces. The [private original archive](https://github.com/Ali-Mehrhosseini/kubernetes-storage-knowledge/tree/1d25eef28958578d7158343ddf8c91cacabd7361/evidence/aws-object-storage-warp) contains 84 verified Warp traces, four failed traces and other original evidence. Its access controls are unchanged. No raw private evidence or credential-bearing files are published here.
