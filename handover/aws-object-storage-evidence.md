# AWS Ceph RGW and MinIO benchmark evidence

2026-12-14. The owner selected private GitHub storage for the evidence and a link on the public presentation branch.

- Private branch `evidence/aws-object-storage-warp`, commit `1d25eef28958578d7158343ddf8c91cacabd7361`. [Archive and manifest](https://github.com/Ali-Mehrhosseini/kubernetes-storage-knowledge/tree/1d25eef28958578d7158343ddf8c91cacabd7361/evidence/aws-object-storage-warp). Scope: 1,310 indexed evidence files, including 42 verified performance traces per backend, four failed-attempt traces, and all 10 verified capacity-upload records. Two MinIO capacity repetitions remain incomplete.
- S3 credential values in the headers of 88 Warp traces were redacted before recompression. All request rows matched the local originals byte for byte. Another 201 supporting files matched authentication-related markers and remained local. The manifest records source and stored SHA-256. All archived payloads were verified against the committed Git blobs, and the private branch head was confirmed after push.
- Shared preview commit `ace08bc3d0778edf7fb9574555172eb54dfc0ad8` adds [the public archive link](https://github.com/Ali-Mehrhosseini/kubernetes-storage-presentation/blob/ace08bc3d0778edf7fb9574555172eb54dfc0ad8/data/aws-object-storage/README.md). No slide changes, browser QA or main merge. [Local preview](http://localhost:8082/). Port 8082 did not respond during verification.

## Shareable results on GitHub

Preview commit `575d75e2ee2234583b95081e8852ca7cfaf27082` adds [four public measurement tables](https://github.com/Ali-Mehrhosseini/kubernetes-storage-presentation/tree/575d75e2ee2234583b95081e8852ca7cfaf27082/data/aws-object-storage) for performance, latency, resource usage and capacity. The tables exclude deployment identifiers, internal evidence paths and absolute trial timestamps. Verified GitHub read-back row counts of 112, 128, 784 and 14 respectively. The request-level evidence link remains in the index. No slide changes, browser QA or main merge. [Local preview](http://localhost:8082/) was unreachable at verification.
