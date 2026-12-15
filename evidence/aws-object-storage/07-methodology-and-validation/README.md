# Methodology, validation and exclusions

- [Canonical protocol and data dictionary](../../../data/aws-object-storage/README.md)
- [All 84 verified Warp trace checksums](warp-trials.csv)
- [Seven excluded attempts](excluded-attempts.csv) (four archived failed traces; repeated condition/repetition may represent separate attempts)
- [Private archive and integrity report](https://github.com/Ali-Mehrhosseini/kubernetes-storage-knowledge/tree/1d25eef28958578d7158343ddf8c91cacabd7361/evidence/aws-object-storage-warp)
- [Private manifest](https://github.com/Ali-Mehrhosseini/kubernetes-storage-knowledge/blob/1d25eef28958578d7158343ddf8c91cacabd7361/evidence/aws-object-storage-warp/MANIFEST.csv) — 1,310 preserved file records, including raw request traces, commands, logs, validation, host telemetry and capacity evidence.

The original compressed traces are access-controlled. The archive documents credential redaction in trace headers, with unchanged request rows, and 201 withheld supporting files. This index does not publish private paths, credentials, or raw lab files. Successful trial CSVs exclude failed attempts. GET preparation is not included in timed GET throughput. Scheduled duration is 30 seconds; actual measurement spans are recorded in the performance CSV. Distinguish S3 requests/s from disk IOPS.
