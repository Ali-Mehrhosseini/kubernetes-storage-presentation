# AWS fio evidence

**Presentation-aligned evidence:** [Browse write size, queue depth, mixed I/O, pod placement, recovery and decision folders](../../evidence/aws-block-storage/README.md). These include sanitized individual measurements and exact source references, while the original index below remains intact.

[Raw-file index](raw-files.csv) maps all 371 distinct, recovered fio JSON files to the AWS tests that used them, with SHA-256 checksums and links to the derived job files. The links open the original, byte-preserved JSON in the [private research repository](https://github.com/Ali-Mehrhosseini/kubernetes-storage-knowledge). GitHub access to that repository is required. [Chart data](../aws-experiments-results.csv) contains the figures shown in the presentation.

## Job files

The `.fio` files reconstruct the global and per-job settings reported by fio. Shared settings use one file across tests. The original CLI launcher or Kubernetes setup supplies orchestration and options that fio may omit from its JSON, including time-based execution. The templates use `FIO_TEST_FILE` for a disposable benchmark file. Some workloads write or overwrite data.

Recovered original launchers

- [Ceph baseline and CRUSH scaling launcher](https://github.com/Ali-Mehrhosseini/kubernetes-storage-knowledge/blob/2cf25aaf316b5829aa2c9273c66a8e5373c5b8ef/evidence/scripts/P0580--lab.sh) for AWS-01–06
- [AWS block suite launcher](https://github.com/Ali-Mehrhosseini/kubernetes-storage-knowledge/blob/2cf25aaf316b5829aa2c9273c66a8e5373c5b8ef/evidence/scripts/P0129--aws-block-suite.sh) for AWS-11–18
- [Large-block random-write launcher](https://github.com/Ali-Mehrhosseini/kubernetes-storage-knowledge/blob/2cf25aaf316b5829aa2c9273c66a8e5373c5b8ef/evidence/scripts/P0176--aws-block-large-random.sh) for AWS-19–22

## Evidence by test

File counts are deduplicated within each test and role. Placement and reboot procedures are documented in the linked experiment records.

| AWS test | Trial JSON | Preparation JSON | Job files reconstructed from JSON |
| --- | ---: | ---: | --- |
| [AWS-01](https://github.com/Ali-Mehrhosseini/kubernetes-storage-knowledge/blob/2cf25aaf316b5829aa2c9273c66a8e5373c5b8ef/experiments/records/AWS-01.md) | 3 | 0 | [randwrite 4k QD1](jobs/randwrite-4k-qd1-60s.fio) |
| [AWS-02](https://github.com/Ali-Mehrhosseini/kubernetes-storage-knowledge/blob/2cf25aaf316b5829aa2c9273c66a8e5373c5b8ef/experiments/records/AWS-02.md) | 3 | 0 | [randwrite 4k QD1](jobs/randwrite-4k-qd1-60s.fio) |
| [AWS-03](https://github.com/Ali-Mehrhosseini/kubernetes-storage-knowledge/blob/2cf25aaf316b5829aa2c9273c66a8e5373c5b8ef/experiments/records/AWS-03.md) | 3 | 0 | [randwrite 4k QD1](jobs/randwrite-4k-qd1-60s.fio) |
| [AWS-04](https://github.com/Ali-Mehrhosseini/kubernetes-storage-knowledge/blob/2cf25aaf316b5829aa2c9273c66a8e5373c5b8ef/experiments/records/AWS-04.md) | 3 | 0 | [randwrite 4k QD1](jobs/randwrite-4k-qd1-60s.fio) |
| [AWS-05](https://github.com/Ali-Mehrhosseini/kubernetes-storage-knowledge/blob/2cf25aaf316b5829aa2c9273c66a8e5373c5b8ef/experiments/records/AWS-05.md) | 3 | 0 | [randwrite 4k QD1](jobs/randwrite-4k-qd1-60s.fio) |
| [AWS-06](https://github.com/Ali-Mehrhosseini/kubernetes-storage-knowledge/blob/2cf25aaf316b5829aa2c9273c66a8e5373c5b8ef/experiments/records/AWS-06.md) | 3 | 0 | [randwrite 4k QD1](jobs/randwrite-4k-qd1-60s.fio) |
| [AWS-07](https://github.com/Ali-Mehrhosseini/kubernetes-storage-knowledge/blob/2cf25aaf316b5829aa2c9273c66a8e5373c5b8ef/experiments/records/AWS-07.md) | 6 | 2 | [randwrite 4k QD1](jobs/randwrite-4k-qd1-60s.fio), [write 1M QD1 · preparation](jobs/write-1m-qd1-512m-file.fio) |
| [AWS-08](https://github.com/Ali-Mehrhosseini/kubernetes-storage-knowledge/blob/2cf25aaf316b5829aa2c9273c66a8e5373c5b8ef/experiments/records/AWS-08.md) | 6 | 2 | [randwrite 4k QD1](jobs/randwrite-4k-qd1-60s.fio), [write 1M QD1 · preparation](jobs/write-1m-qd1-512m-file.fio) |
| [AWS-09](https://github.com/Ali-Mehrhosseini/kubernetes-storage-knowledge/blob/2cf25aaf316b5829aa2c9273c66a8e5373c5b8ef/experiments/records/AWS-09.md) | 12 | 4 | [randwrite 4k QD8](jobs/randwrite-4k-qd8-60s.fio), [write 1M QD1 · preparation](jobs/write-1m-qd1-512m-file.fio) |
| [AWS-10](https://github.com/Ali-Mehrhosseini/kubernetes-storage-knowledge/blob/2cf25aaf316b5829aa2c9273c66a8e5373c5b8ef/experiments/records/AWS-10.md) | 12 | 4 | [randwrite 4k QD16](jobs/randwrite-4k-qd16-60s.fio), [write 1M QD1 · preparation](jobs/write-1m-qd1-512m-file.fio) |
| [AWS-11](https://github.com/Ali-Mehrhosseini/kubernetes-storage-knowledge/blob/2cf25aaf316b5829aa2c9273c66a8e5373c5b8ef/experiments/records/AWS-11.md) | 12 | 4 | [randrw 4k QD8](jobs/randrw-4k-qd8-70pct-read-60s.fio), [write 1M QD1 · preparation](jobs/write-1m-qd1-512m-file.fio) |
| [AWS-12](https://github.com/Ali-Mehrhosseini/kubernetes-storage-knowledge/blob/2cf25aaf316b5829aa2c9273c66a8e5373c5b8ef/experiments/records/AWS-12.md) | 12 | 4 | [randwrite 4k QD2](jobs/randwrite-4k-qd2-60s.fio), [write 1M QD1 · preparation](jobs/write-1m-qd1-512m-file.fio) |
| [AWS-13](https://github.com/Ali-Mehrhosseini/kubernetes-storage-knowledge/blob/2cf25aaf316b5829aa2c9273c66a8e5373c5b8ef/experiments/records/AWS-13.md) | 12 | 4 | [randwrite 4k QD4](jobs/randwrite-4k-qd4-60s.fio), [write 1M QD1 · preparation](jobs/write-1m-qd1-512m-file.fio) |
| [AWS-14](https://github.com/Ali-Mehrhosseini/kubernetes-storage-knowledge/blob/2cf25aaf316b5829aa2c9273c66a8e5373c5b8ef/experiments/records/AWS-14.md) | 12 | 4 | [randwrite 4k QD32](jobs/randwrite-4k-qd32-60s.fio), [write 1M QD1 · preparation](jobs/write-1m-qd1-512m-file.fio) |
| [AWS-15](https://github.com/Ali-Mehrhosseini/kubernetes-storage-knowledge/blob/2cf25aaf316b5829aa2c9273c66a8e5373c5b8ef/experiments/records/AWS-15.md) | 12 | 4 | [randwrite 8k QD16](jobs/randwrite-8k-qd16-60s.fio), [write 1M QD1 · preparation](jobs/write-1m-qd1-512m-file.fio) |
| [AWS-16](https://github.com/Ali-Mehrhosseini/kubernetes-storage-knowledge/blob/2cf25aaf316b5829aa2c9273c66a8e5373c5b8ef/experiments/records/AWS-16.md) | 12 | 4 | [randwrite 16k QD16](jobs/randwrite-16k-qd16-60s.fio), [write 1M QD1 · preparation](jobs/write-1m-qd1-512m-file.fio) |
| [AWS-17](https://github.com/Ali-Mehrhosseini/kubernetes-storage-knowledge/blob/2cf25aaf316b5829aa2c9273c66a8e5373c5b8ef/experiments/records/AWS-17.md) | 12 | 4 | [randwrite 64k QD16](jobs/randwrite-64k-qd16-60s.fio), [write 1M QD1 · preparation](jobs/write-1m-qd1-512m-file.fio) |
| [AWS-18](https://github.com/Ali-Mehrhosseini/kubernetes-storage-knowledge/blob/2cf25aaf316b5829aa2c9273c66a8e5373c5b8ef/experiments/records/AWS-18.md) | 12 | 4 | [write 1M QD8 · 4G](jobs/write-1m-qd8-60s-4g-file.fio), [write 1M QD1 · 4G · preparation](jobs/write-1m-qd1-4g-file.fio) |
| [AWS-19](https://github.com/Ali-Mehrhosseini/kubernetes-storage-knowledge/blob/2cf25aaf316b5829aa2c9273c66a8e5373c5b8ef/experiments/records/AWS-19.md) | 12 | 4 | [randwrite 32k QD16](jobs/randwrite-32k-qd16-60s.fio), [write 1M QD1 · preparation](jobs/write-1m-qd1-512m-file.fio) |
| [AWS-20](https://github.com/Ali-Mehrhosseini/kubernetes-storage-knowledge/blob/2cf25aaf316b5829aa2c9273c66a8e5373c5b8ef/experiments/records/AWS-20.md) | 12 | 4 | [randwrite 64k QD16](jobs/randwrite-64k-qd16-60s.fio), [write 1M QD1 · preparation](jobs/write-1m-qd1-512m-file.fio) |
| [AWS-21](https://github.com/Ali-Mehrhosseini/kubernetes-storage-knowledge/blob/2cf25aaf316b5829aa2c9273c66a8e5373c5b8ef/experiments/records/AWS-21.md) | 12 | 4 | [randwrite 128k QD16](jobs/randwrite-128k-qd16-60s.fio), [write 1M QD1 · preparation](jobs/write-1m-qd1-512m-file.fio) |
| [AWS-22](https://github.com/Ali-Mehrhosseini/kubernetes-storage-knowledge/blob/2cf25aaf316b5829aa2c9273c66a8e5373c5b8ef/experiments/records/AWS-22.md) | 12 | 4 | [randwrite 256k QD16](jobs/randwrite-256k-qd16-60s.fio), [write 1M QD1 · preparation](jobs/write-1m-qd1-512m-file.fio) |
| [AWS-23](https://github.com/Ali-Mehrhosseini/kubernetes-storage-knowledge/blob/2cf25aaf316b5829aa2c9273c66a8e5373c5b8ef/experiments/records/AWS-23.md) | 1 | 0 | [randwrite 4k QD8 · ceph](jobs/randwrite-4k-qd8-720s-ceph.fio) |
| [AWS-24](https://github.com/Ali-Mehrhosseini/kubernetes-storage-knowledge/blob/2cf25aaf316b5829aa2c9273c66a8e5373c5b8ef/experiments/records/AWS-24.md) | 1 | 0 | [randwrite 4k QD8 · longhorn](jobs/randwrite-4k-qd8-720s-longhorn.fio) |
| [AWS-25](https://github.com/Ali-Mehrhosseini/kubernetes-storage-knowledge/blob/2cf25aaf316b5829aa2c9273c66a8e5373c5b8ef/experiments/records/AWS-25.md) | 1 | 0 | [randread 4k QD8 · ceph-read](jobs/randread-4k-qd8-720s-ceph-read.fio) |
| [AWS-26](https://github.com/Ali-Mehrhosseini/kubernetes-storage-knowledge/blob/2cf25aaf316b5829aa2c9273c66a8e5373c5b8ef/experiments/records/AWS-26.md) | 1 | 0 | [randread 4k QD8 · longhorn-read](jobs/randread-4k-qd8-720s-longhorn-read.fio) |
| [AWS-27](https://github.com/Ali-Mehrhosseini/kubernetes-storage-knowledge/blob/2cf25aaf316b5829aa2c9273c66a8e5373c5b8ef/experiments/records/AWS-27.md) | 1 | 0 | [randrw 4k QD8 · ceph-mixed](jobs/randrw-4k-qd8-70pct-read-720s-ceph-mixed.fio) |
| [AWS-28](https://github.com/Ali-Mehrhosseini/kubernetes-storage-knowledge/blob/2cf25aaf316b5829aa2c9273c66a8e5373c5b8ef/experiments/records/AWS-28.md) | 1 | 0 | [randrw 4k QD8 · longhorn-mixed](jobs/randrw-4k-qd8-70pct-read-720s-longhorn-mixed.fio) |
| [AWS-29](https://github.com/Ali-Mehrhosseini/kubernetes-storage-knowledge/blob/2cf25aaf316b5829aa2c9273c66a8e5373c5b8ef/experiments/records/AWS-29.md) | 2 | 0 | [randwrite 4k QD8](jobs/randwrite-4k-qd8-60s.fio), [randwrite 4k QD8 · ceph](jobs/randwrite-4k-qd8-360s-ceph.fio) |
| [AWS-30](https://github.com/Ali-Mehrhosseini/kubernetes-storage-knowledge/blob/2cf25aaf316b5829aa2c9273c66a8e5373c5b8ef/experiments/records/AWS-30.md) | 0 | 1 | [write 1M QD1 · preparation](jobs/write-1m-qd1-512m-file.fio) |
| [AWS-31](https://github.com/Ali-Mehrhosseini/kubernetes-storage-knowledge/blob/2cf25aaf316b5829aa2c9273c66a8e5373c5b8ef/experiments/records/AWS-31.md) | 10 | 8 | [randrw 4k QD8](jobs/randrw-4k-qd8-70pct-read-60s.fio), [write 1M QD1 · preparation](jobs/write-1m-qd1-512m-file.fio) |
| [AWS-32](https://github.com/Ali-Mehrhosseini/kubernetes-storage-knowledge/blob/2cf25aaf316b5829aa2c9273c66a8e5373c5b8ef/experiments/records/AWS-32.md) | 10 | 8 | [randrw 4k QD8](jobs/randrw-4k-qd8-70pct-read-60s.fio), [write 1M QD1 · preparation](jobs/write-1m-qd1-512m-file.fio) |
| [AWS-33](https://github.com/Ali-Mehrhosseini/kubernetes-storage-knowledge/blob/2cf25aaf316b5829aa2c9273c66a8e5373c5b8ef/experiments/records/AWS-33.md) | 16 | 16 | [randrw 4k QD8](jobs/randrw-4k-qd8-70pct-read-60s.fio), [write 1M QD1 · preparation](jobs/write-1m-qd1-512m-file.fio) |
| [AWS-34](https://github.com/Ali-Mehrhosseini/kubernetes-storage-knowledge/blob/2cf25aaf316b5829aa2c9273c66a8e5373c5b8ef/experiments/records/AWS-34.md) | 4 | 8 | [randrw 4k QD8](jobs/randrw-4k-qd8-70pct-read-60s.fio), [write 1M QD1 · preparation](jobs/write-1m-qd1-512m-file.fio) |
| [AWS-35](https://github.com/Ali-Mehrhosseini/kubernetes-storage-knowledge/blob/2cf25aaf316b5829aa2c9273c66a8e5373c5b8ef/experiments/records/AWS-35.md) | 4 | 8 | [randrw 4k QD8](jobs/randrw-4k-qd8-70pct-read-60s.fio), [write 1M QD1 · preparation](jobs/write-1m-qd1-512m-file.fio) |
| [AWS-36](https://github.com/Ali-Mehrhosseini/kubernetes-storage-knowledge/blob/2cf25aaf316b5829aa2c9273c66a8e5373c5b8ef/experiments/records/AWS-36.md) | 4 | 8 | [randrw 4k QD8](jobs/randrw-4k-qd8-70pct-read-60s.fio), [write 1M QD1 · preparation](jobs/write-1m-qd1-512m-file.fio) |
| [AWS-37](https://github.com/Ali-Mehrhosseini/kubernetes-storage-knowledge/blob/2cf25aaf316b5829aa2c9273c66a8e5373c5b8ef/experiments/records/AWS-37.md) | 0 | 0 | Setup record |
| [AWS-38](https://github.com/Ali-Mehrhosseini/kubernetes-storage-knowledge/blob/2cf25aaf316b5829aa2c9273c66a8e5373c5b8ef/experiments/records/AWS-38.md) | 0 | 0 | Setup record |

**Known gap.** AWS-29 has a baseline JSON and one surviving JSON for the overlapping phase. Independent reports for both overlapping invocations were not recovered. AWS-30 is preparation only. AWS-37 and AWS-38 document setup.
