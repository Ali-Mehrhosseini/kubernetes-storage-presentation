# fio methodology and provenance

[Recorded job files](../../../data/aws-fio/README.md) · [All 371 distinct raw-file checksums and links](../../../data/aws-fio/raw-files.csv)

The matched tests used **fio-3.36** and Linux native asynchronous I/O (`libaio`) with direct I/O. fio generates operations against a test file on the mounted PVC; it is not an application benchmark. See the [original research index](https://github.com/Ali-Mehrhosseini/kubernetes-storage-knowledge/blob/2cf25aaf316b5829aa2c9273c66a8e5373c5b8ef/indexes/phase3/recomputed-fio-results.csv) and [per-job index](https://github.com/Ali-Mehrhosseini/kubernetes-storage-knowledge/blob/2cf25aaf316b5829aa2c9273c66a8e5373c5b8ef/indexes/phase3/fio-per-job-results.csv) (private access required).

The original recorded test settings are in each workload's job-settings.csv. The existing job templates reconstruct JSON-reported options; some execution flags, such as time_based, are supplied by the recorded launcher. The original CLI launcher and historical Kubernetes admission-time manifests are not fully recovered for every test. Do not treat reconstructed templates as byte-identical original scripts.

## Example commands (reconstructed from recorded settings)

**Warning:** these commands write to a disposable benchmark file on the mounted test PVC. Never use a production volume or an existing file containing valuable data. Run each backend separately, with the same volume setup. This example is not a new experiment or a complete automated orchestration script. The runtime flag is a configured duration; actual elapsed time is recorded in the trial CSV.

```bash
# Set this only inside a dedicated benchmark pod, on its disposable test PVC.
FIO_TEST_FILE=/data/fio-test.bin
# Prepare a disposable 512 MiB file, then run one 4 KiB/QD8 write test.
fio --name=prefill --filename="$FIO_TEST_FILE" --size=512M --rw=write --bs=1M --ioengine=libaio --iodepth=1 --direct=1 --end_fsync=1 --output-format=json
fio --name=randwrite-4k-qd8 --filename="$FIO_TEST_FILE" --size=512M --allow_file_create=0 --rw=randwrite --bs=4k --ioengine=libaio --iodepth=8 --direct=1 --time_based --runtime=60 --output-format=json
# Mixed workload: target 70% random reads and 30% random writes.
fio --name=mixed-4k-qd8 --filename="$FIO_TEST_FILE" --size=512M --allow_file_create=0 --rw=randrw --rwmixread=70 --bs=4k --ioengine=libaio --iodepth=8 --direct=1 --time_based --runtime=60 --output-format=json
```

The sequential workload uses a separately prepared 4 GiB file. Multi-pod tests use one PVC and one concurrent fio client per pod; the layout and coordinated start are external to fio. Restart tests require externally coordinated worker reboot and health sampling; the job settings alone cannot reproduce those timelines. No automated reboot command is provided here.

## Validation and limits

- 66 source aggregate rows recomputed from matching original indexed evidence IDs; IOPS, MiB/s and P99 checked within 0.000002 of archived aggregate values. 222 unique selected report hashes across the evidence views. Reused conditions appear in multiple folders, not additional trials.
- Public CSVs contain allowlisted measurement and configuration columns, derived P50/P99 in ms, and checksum-linked pointers. They do not contain raw JSON payloads, local filesystem paths, credentials, or deployment identifiers. Original JSON reports remain private.
- Trial errors must be zero for selected report rows; this does not establish application-level data integrity. Excluded overlapping or aborted tests and unverified resource comparisons are not used in the decision guide.
- [Recovery checklist](https://github.com/Ali-Mehrhosseini/kubernetes-storage-knowledge/blob/2cf25aaf316b5829aa2c9273c66a8e5373c5b8ef/indexes/phase3/remaining-recovery-checklist.md) (private) documents missing provenance and other limitations.
