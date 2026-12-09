# Senior-engineer scenario review — database and node-local data

## Causal model
- Derived illustrative example, not an experiment or production deployment. Original study material remains unchanged.
- Single controller-managed database Pod using a node-local directory on Worker 1 (e.g. a hostPath mount, no network storage or database replication). Its disk remains intact. Worker 2 has its own independent disk. The numbered cells represent logical records, not actual sectors or measured capacity.
- A planned node maintenance event cordons/drains Worker 1. Assuming the workload can be evicted and Worker 2 has capacity and satisfies constraints, the managing controller creates a replacement Pod; it is a distinct Pod. Eviction animation is symbolic, not a physical explosion. No claim of immediate failover or that Kubernetes moves a Pod UID.
- The six records on Worker 1 remain in the node-local directory. A replacement using its own directory on Worker 2 cannot read the old records. An illustrative read of order 1042 demonstrates the missing record. Amber means inaccessible from the replacement, not erased or guaranteed recoverable ephemeral data.
- This is intentionally different from container-writable-layer data, whose lifetime is ephemeral. A PV/PVC alone does not ensure portability: the backing storage and scheduling/access constraints determine where a volume can be mounted.
- Visual decision: two workers, database Pod, numbered disk cells, write/read paths, simple maintenance status, meaningful headline. Removed redundant bottom-of-disk labels and misleading blocked network link. Preserve light Longhorn style, cinematic transition, reverse scrolling and original study record.

## Verified technical references
- Kubernetes Pod Lifecycle: https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/
- Kubernetes Pods: https://kubernetes.io/docs/concepts/workloads/pods/
- Kubernetes Volumes (hostPath, local and ephemeral volume distinctions): https://kubernetes.io/docs/concepts/storage/volumes/
- Kubernetes Local ephemeral storage: https://kubernetes.io/docs/concepts/storage/ephemeral-storage/
- Node maintenance scenario assumes normal managed workload eviction; not a deployment recipe.

## QA
Source checks and updated browser test assert database identity, two disks, retained record IDs, maintenance and read phase states, and absence of redundant labels. Actual browser and screenshot acceptance pending; earlier mode-switch issue remains open. Review branch only.