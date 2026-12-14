# AWS object-storage benchmark evidence

The [private evidence archive](https://github.com/Ali-Mehrhosseini/kubernetes-storage-knowledge/tree/1d25eef28958578d7158343ddf8c91cacabd7361/evidence/aws-object-storage-warp) contains the Ceph RGW and MinIO Warp request traces from the AWS object-storage study, associated capacity records and a per-file checksum manifest. It includes 42 verified performance trials per backend. Warp's trace headers have credential values removed. The request rows are byte-for-byte identical to the local originals.

Access requires permission to the private research repository.
