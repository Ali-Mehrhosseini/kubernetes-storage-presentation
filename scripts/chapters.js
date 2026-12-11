/* Chapter catalog. */
window.StorageChapters=[
  {
    "id": "kubernetes",
    "label": "Kubernetes",
    "icon": "box",
    "slides": [{"id":"k8s-pv-pvc-sc","label":"PV, PVC and StorageClass","path":"slides/kubernetes/pv-pvc-sc.html"}]
  },
  {
    "id": "longhorn",
    "label": "Longhorn",
    "icon": "hard-drive",
    "slides": [
      {
        "id": "write",
        "label": "Write operation",
        "path": "slides/longhorn/write-operation.html"
      },
      {
        "id": "thin",
        "label": "Thin provisioning",
        "path": "slides/longhorn/thin-provisioning.html"
      },
      {
        "id": "engine",
        "label": "Engine architecture",
        "path": "slides/longhorn/engine-architecture.html"
      },
      {
        "id": "read",
        "label": "Read operation",
        "path": "slides/longhorn/read-operation.html"
      },
      {
        "id": "latency",
        "label": "Synchronous write latency",
        "path": "slides/longhorn/write-latency.html"
      },
      {
        "id": "failure",
        "label": "Replica failure",
        "path": "slides/longhorn/replica-failure.html"
      },
      {
        "id": "control-data",
        "label": "Control plane & data plane",
        "path": "slides/longhorn/control-data.html"
      }
    ]
  },
  {
    "id": "ceph",
    "label": "Rook / Ceph",
    "icon": "network",
    "slides": [
      {"id":"ceph-meet-test","label":"Meet Ceph — test lesson","path":"drafts/ceph-meet-test.html"},
      {"id":"ceph-osd-test","label":"OSD — who manages the disks?","path":"drafts/ceph-osd-test.html"},
      {"id":"ceph-client-test","label":"Ceph Client — who connects applications to Ceph?","path":"drafts/ceph-client-test.html"},
      {"id":"ceph-architecture","label":"Architecture and write path","path":"slides/ceph/architecture.html"},
      {"id":"ceph-placement","label":"RADOS, pools, PGs and CRUSH","path":"slides/ceph/placement.html"}
    ]
  },
  {
    "id": "aws",
    "label": "AWS architecture",
    "icon": "layers",
    "slides": []
  },
  {
    "id": "s3",
    "label": "Amazon S3",
    "icon": "database",
    "slides": []
  },
  {
    "id": "minio",
    "label": "MinIO",
    "icon": "database",
    "slides": []
  },
  {
    "id": "networking",
    "label": "Networking",
    "icon": "network",
    "slides": [
      {"id":"network-ring-buffer","label":"Linux ring buffers","path":"slides/networking/ring-buffer.html"}
    ]
  },
  {
    "id": "multicluster",
    "label": "Multi-cluster",
    "icon": "network",
    "slides": []
  },
  {"id":"storage-fundamentals","label":"Storage fundamentals","icon":"database","slides":[{"id":"storage-types","label":"Block, file and object storage","path":"slides/storage/types.html"}]}
];
