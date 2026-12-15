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
      {"id":"ceph-overview","label":"Inside a Ceph cluster","path":"drafts/ceph-overview.html"},
      {"id":"ceph-meet-test","label":"Meet Ceph — test lesson","path":"drafts/ceph-meet-test.html"},
      {"id":"ceph-osd-test","label":"OSD — who manages the disks?","path":"drafts/ceph-osd-test.html"},
      {"id":"ceph-client-test","label":"Ceph Client — who connects applications to Ceph?","path":"drafts/ceph-beginner-deck.html","stackId":"slide-ceph-architecture"},
      {"id":"ceph-architecture","label":"Architecture and write path","path":"slides/ceph/architecture.html"},
      {"id":"ceph-placement","label":"RADOS, pools, PGs and CRUSH","path":"slides/ceph/placement.html"},
      {"id":"ceph-mon-existing","label":"MON — cluster coordination","path":"slides/ceph/architecture.html","sourceTopic":"ceph-architecture","profileOnly":true},
      {"id":"ceph-mgr-existing","label":"MGR — monitoring and management","path":"slides/ceph/architecture.html","sourceTopic":"ceph-architecture","profileOnly":true},
      {"id":"ceph-rados-existing","label":"RADOS — common foundation","path":"slides/ceph/placement.html","sourceTopic":"ceph-placement","profileOnly":true},
      {"id":"ceph-interfaces-existing","label":"RBD, CephFS and RGW","path":"slides/ceph/architecture.html","sourceTopic":"ceph-architecture","profileOnly":true},
      {"id":"ceph-objects-existing","label":"How Ceph writes an object across its acting set [2, 4, 6]","path":"drafts/ceph-beginner-deck.html","stackId":"slide-acting-set-246","profileOnly":true},
      {"id":"ceph-pools-existing","label":"Pools — storage policies","path":"slides/ceph/placement.html","sourceTopic":"ceph-placement","profileOnly":true},
      {"id":"ceph-pg-existing","label":"Placement groups","path":"drafts/ceph-beginner-deck.html","stackId":"ceph-pg-chapter","profileOnly":true},
      {"id":"ceph-hashing-existing","label":"Object-to-PG hashing","path":"slides/ceph/placement.html","sourceTopic":"ceph-placement","profileOnly":true},
      {"id":"ceph-crush-existing","label":"CRUSH — placement and replication","path":"drafts/ceph-beginner-deck.html","stackId":"ceph-crush-chapter","profileOnly":true},
      {"id":"ceph-domains-existing","label":"CRUSH topology and failure domains","path":"slides/ceph/placement.html","sourceTopic":"ceph-placement","profileOnly":true},
      {"id":"ceph-write-existing","label":"Complete write operation","path":"slides/ceph/architecture.html","sourceTopic":"ceph-architecture","profileOnly":true},
      {"id":"ceph-expansion-existing","label":"Cluster expansion and rebalancing","path":"slides/ceph/placement.html","sourceTopic":"ceph-placement","profileOnly":true}
    ]
  },
  {
    "id": "aws",
    "label": "AWS architecture",
    "icon": "layers",
    "slides": [
      {"id":"aws-block-tests","label":"Block storage experiments · Longhorn vs Ceph RBD","path":"drafts/aws-experiments.html","profileOnly":true,"experiment":true},
      {"id":"aws-object-tests","label":"Object storage experiments · Ceph RGW vs MinIO","path":"drafts/object-storage-experiments.html","profileOnly":true,"experiment":true}
    ]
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
