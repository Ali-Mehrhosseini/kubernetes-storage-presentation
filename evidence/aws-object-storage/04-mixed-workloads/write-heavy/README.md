# Write-heavy workload

1 MiB, concurrency 8, 10% GET / 90% PUT target. CSV preserves actual operation counts.

**Protocol:** Warp 1.8.2, 30 seconds scheduled, three repetitions per condition and backend, matched nominal AWS hardware in separate deployments. Compare only identical conditions. The CSVs are unmodified data rows selected from the [canonical dataset](../../../../data/aws-object-storage/README.md).

[Presentation slide](../../../../drafts/object-storage-experiments.html#/5/3)

## Measurements

| File | Trial rows | Summary rows |
|---|---:|---:|
| [performance.csv](performance.csv) | 6 | 2 |
| [latency.csv](latency.csv) | 12 | 4 |
| [resource-usage.csv](resource-usage.csv) | 42 | 14 |

For individual runs, filter `level=trial`; for three-run means, filter `level=condition_summary`. Read the original units from the column headers. Sample SD describes run variation, not statistical significance. Resource telemetry is host-level and coverage varies.

## Original Warp evidence

[warp-trials.csv](warp-trials.csv) lists every verified request-level trace for these conditions with original and archived (credential-redacted) SHA-256 values. The [private evidence manifest](https://github.com/Ali-Mehrhosseini/kubernetes-storage-knowledge/blob/1d25eef28958578d7158343ddf8c91cacabd7361/evidence/aws-object-storage-warp/MANIFEST.csv) resolves `backend`, `condition`, `repetition` and checksum to the archived trace and supporting commands, validation, logs and telemetry. Access requires permission to the private research repository. See [archive documentation](https://github.com/Ali-Mehrhosseini/kubernetes-storage-knowledge/tree/1d25eef28958578d7158343ddf8c91cacabd7361/evidence/aws-object-storage-warp). No private files, credentials or deployment identifiers are copied here.

Exact workload IDs: `write-heavy-mixed`.
