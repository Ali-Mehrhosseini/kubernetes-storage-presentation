window.PVScrollStory={
  "lesson": "k8s-pv-pvc-sc",
  "files": {
    "static": [
      {
        "id": "pv",
        "name": "pv-definition.yaml",
        "weight": 1,
        "lines": [
          "apiVersion: v1",
          "kind: PersistentVolume",
          "metadata:",
          "  name: pv-vol1",
          "spec:",
          "  accessModes:",
          "    - ReadWriteOnce",
          "  capacity:",
          "    storage: 500Mi",
          "  gcePersistentDisk:",
          "    pdName: pd-disk",
          "    fsType: ext4"
        ],
        "fields": [
          {
            "id": "pv-mode",
            "line": 6,
            "token": "ReadWriteOnce"
          },
          {
            "id": "pv-size",
            "line": 8,
            "token": "500Mi"
          },
          {
            "id": "disk",
            "line": 10,
            "token": "pd-disk"
          }
        ]
      },
      {
        "id": "pvc",
        "name": "pvc-definition.yaml",
        "weight": 1,
        "lines": [
          "apiVersion: v1",
          "kind: PersistentVolumeClaim",
          "metadata:",
          "  name: myclaim",
          "spec:",
          "  accessModes:",
          "    - ReadWriteOnce",
          "  resources:",
          "    requests:",
          "      storage: 500Mi"
        ],
        "fields": [
          {
            "id": "claim",
            "line": 3,
            "token": "myclaim"
          },
          {
            "id": "claim-mode",
            "line": 6,
            "token": "ReadWriteOnce"
          },
          {
            "id": "claim-size",
            "line": 9,
            "token": "500Mi"
          }
        ]
      },
      {
        "id": "pod",
        "name": "pod-definition.yaml",
        "weight": 1.55,
        "lines": [
          "apiVersion: v1",
          "kind: Pod",
          "metadata:",
          "  name: random-number-generator",
          "spec:",
          "  containers:",
          "    - image: alpine",
          "      name: alpine",
          "      command: [\"/bin/sh\",\"-c\"]",
          "      args: [\"shuf -i 0-100 -n 1 >> /opt/number.out;\"]",
          "      volumeMounts:",
          "        - mountPath: /opt",
          "          name: data-volume",
          "  volumes:",
          "    - name: data-volume",
          "      persistentVolumeClaim:",
          "        claimName: myclaim"
        ],
        "fields": [
          {
            "id": "pod-claim",
            "line": 16,
            "token": "myclaim"
          },
          {
            "id": "mount",
            "line": 11,
            "token": "/opt"
          }
        ]
      }
    ],
    "dynamic": [
      {
        "id": "sc",
        "name": "storageclass.yaml",
        "weight": 1,
        "lines": [
          "apiVersion: storage.k8s.io/v1",
          "kind: StorageClass",
          "metadata:",
          "  name: longhorn",
          "provisioner: driver.longhorn.io",
          "parameters:",
          "  numberOfReplicas: \"3\""
        ],
        "fields": [
          {
            "id": "sc-name",
            "line": 3,
            "token": "longhorn"
          },
          {
            "id": "driver",
            "line": 4,
            "token": "driver.longhorn.io"
          },
          {
            "id": "replicas",
            "line": 6,
            "token": "\"3\""
          }
        ]
      },
      {
        "id": "pvc",
        "name": "pvc.yaml",
        "weight": 1.05,
        "lines": [
          "apiVersion: v1",
          "kind: PersistentVolumeClaim",
          "metadata:",
          "  name: shop-pvc",
          "spec:",
          "  storageClassName: longhorn",
          "  accessModes:",
          "    - ReadWriteOnce",
          "  resources:",
          "    requests:",
          "      storage: 10Gi"
        ],
        "fields": [
          {
            "id": "claim",
            "line": 3,
            "token": "shop-pvc"
          },
          {
            "id": "select",
            "line": 5,
            "token": "longhorn"
          },
          {
            "id": "size",
            "line": 10,
            "token": "10Gi"
          },
          {
            "id": "mode",
            "line": 7,
            "token": "ReadWriteOnce"
          }
        ]
      },
      {
        "id": "pod",
        "name": "pod.yaml",
        "weight": 1.15,
        "lines": [
          "apiVersion: v1",
          "kind: Pod",
          "metadata:",
          "  name: shop",
          "spec:",
          "  containers:",
          "    - name: app",
          "      image: nginx",
          "      volumeMounts:",
          "        - name: shop-data",
          "          mountPath: /data",
          "  volumes:",
          "    - name: shop-data",
          "      persistentVolumeClaim:",
          "        claimName: shop-pvc"
        ],
        "fields": [
          {
            "id": "mount-name",
            "line": 9,
            "token": "shop-data"
          },
          {
            "id": "volume-name",
            "line": 12,
            "token": "shop-data"
          },
          {
            "id": "pod-claim",
            "line": 14,
            "token": "shop-pvc"
          },
          {
            "id": "mount",
            "line": 10,
            "token": "/data"
          }
        ]
      }
    ]
  },
  "sequence": [
    0,
    1,
    {
      "id": "static-create",
      "title": "Prepare a disk and manually create the PV",
      "caption": "Historical GCE syntax from the reference screenshot; illustrative, not a current deployment manifest.",
      "highlight": [
        "disk",
        "pv-size"
      ],
      "links": [],
      "phase": 0,
      "group": "static",
      "topic": "Static provisioning · historical screenshot",
      "nodes": [
        [
          "Existing disk",
          "pd-disk"
        ],
        [
          "PV",
          "pv-vol1 · 500Mi"
        ],
        [
          "PVC",
          "myclaim · 500Mi"
        ],
        [
          "Pod",
          "/opt"
        ]
      ],
      "active": [
        0,
        1
      ]
    },
    {
      "id": "static-mode",
      "title": "Match the access mode",
      "caption": "ReadWriteOnce matches in this example. The administrator prepares the PV; the developer creates the claim.",
      "highlight": [],
      "links": [
        {
          "from": "pv-mode",
          "to": "claim-mode",
          "direct": true
        }
      ],
      "phase": 1,
      "group": "static",
      "topic": "Static provisioning · historical screenshot",
      "nodes": [
        [
          "Existing disk",
          "pd-disk"
        ],
        [
          "PV",
          "pv-vol1 · 500Mi"
        ],
        [
          "PVC",
          "myclaim · 500Mi"
        ],
        [
          "Pod",
          "/opt"
        ]
      ],
      "active": [
        1,
        2
      ]
    },
    {
      "id": "static-capacity",
      "title": "Match the requested capacity",
      "caption": "The PV offers 500Mi and the PVC requests 500Mi. Kubernetes binds compatible resources.",
      "highlight": [],
      "links": [
        {
          "from": "pv-size",
          "to": "claim-size",
          "direct": false
        }
      ],
      "phase": 2,
      "group": "static",
      "topic": "Static provisioning · historical screenshot",
      "nodes": [
        [
          "Existing disk",
          "pd-disk"
        ],
        [
          "PV",
          "pv-vol1 · 500Mi"
        ],
        [
          "PVC",
          "myclaim · 500Mi"
        ],
        [
          "Pod",
          "/opt"
        ]
      ],
      "active": [
        1,
        2
      ]
    },
    {
      "id": "static-pod",
      "title": "The Pod references the claim by name",
      "caption": "myclaim connects the Pod to the PVC. The underlying disk already exists.",
      "highlight": [
        "mount"
      ],
      "links": [
        {
          "from": "claim",
          "to": "pod-claim",
          "direct": false
        }
      ],
      "phase": 3,
      "group": "static",
      "topic": "Static provisioning · historical screenshot",
      "nodes": [
        [
          "Existing disk",
          "pd-disk"
        ],
        [
          "PV",
          "pv-vol1 · 500Mi"
        ],
        [
          "PVC",
          "myclaim · 500Mi"
        ],
        [
          "Pod",
          "/opt"
        ]
      ],
      "active": [
        2,
        3
      ]
    },
    {
      "id": "dynamic-select",
      "title": "StorageClass selects the storage provider",
      "caption": "The PVC selects longhorn, which specifies the Longhorn driver and three replicas.",
      "highlight": [
        "driver",
        "replicas"
      ],
      "links": [
        {
          "from": "sc-name",
          "to": "select",
          "direct": false
        }
      ],
      "phase": 0,
      "group": "dynamic",
      "topic": "Dynamic provisioning · Longhorn",
      "nodes": [
        [
          "StorageClass",
          "longhorn"
        ],
        [
          "PVC",
          "shop-pvc · 10Gi"
        ],
        [
          "PV + Longhorn volume",
          "Not yet provisioned"
        ],
        [
          "Pod",
          "/data"
        ]
      ],
      "active": [
        0,
        1
      ]
    },
    2,
    3,
    4,
    5,
    {
      "id": "dynamic-create",
      "title": "Provision 10 GiB without manually creating a PV",
      "caption": "The provisioner creates the underlying Longhorn volume and the corresponding PV; Kubernetes binds the claim.",
      "highlight": [
        "size",
        "mode",
        "replicas"
      ],
      "links": [],
      "phase": 1,
      "group": "dynamic",
      "topic": "Dynamic provisioning · Longhorn",
      "nodes": [
        [
          "StorageClass",
          "longhorn"
        ],
        [
          "PVC",
          "shop-pvc · 10Gi"
        ],
        [
          "PV + Longhorn volume",
          "10 GiB · 3 replicas"
        ],
        [
          "Pod",
          "/data"
        ]
      ],
      "active": [
        1,
        2
      ]
    },
    {
      "id": "dynamic-claim",
      "title": "The Pod references shop-pvc",
      "caption": "The Pod references the PVC, not the PV or StorageClass directly.",
      "highlight": [],
      "links": [
        {
          "from": "claim",
          "to": "pod-claim",
          "direct": false
        }
      ],
      "phase": 2,
      "group": "dynamic",
      "topic": "Dynamic provisioning · Longhorn",
      "nodes": [
        [
          "StorageClass",
          "longhorn"
        ],
        [
          "PVC",
          "shop-pvc · 10Gi"
        ],
        [
          "PV + Longhorn volume",
          "10 GiB · 3 replicas"
        ],
        [
          "Pod",
          "/data"
        ]
      ],
      "active": [
        1,
        3
      ]
    },
    {
      "id": "dynamic-mount",
      "title": "Mount the same named volume at /data",
      "caption": "The volumes and volumeMounts sections share shop-data; /data is the mount path.",
      "highlight": [
        "mount"
      ],
      "links": [
        {
          "from": "volume-name",
          "to": "mount-name",
          "direct": false
        }
      ],
      "phase": 3,
      "group": "dynamic",
      "topic": "Dynamic provisioning · Longhorn",
      "nodes": [
        [
          "StorageClass",
          "longhorn"
        ],
        [
          "PVC",
          "shop-pvc · 10Gi"
        ],
        [
          "PV + Longhorn volume",
          "10 GiB · 3 replicas"
        ],
        [
          "Pod",
          "/data"
        ]
      ],
      "active": [
        1,
        3
      ]
    },
    6,
    {
      "type": "table",
      "id": "compare",
      "topic": "Static vs dynamic provisioning",
      "title": "StorageClass automates PV creation",
      "caption": "A PV still exists in both methods. Static provisioning remains supported.",
      "headers": [
        "Resource",
        "Static provisioning",
        "Dynamic provisioning"
      ],
      "rows": [
        [
          "Underlying storage",
          "Prepared manually",
          "Created automatically"
        ],
        [
          "PV",
          "Created manually",
          "Created automatically"
        ],
        [
          "PVC",
          "Created manually",
          "Created manually"
        ],
        [
          "StorageClass",
          "Optional",
          "Defines provisioning"
        ],
        [
          "Pod references",
          "PVC",
          "PVC"
        ]
      ]
    },
    10,
    11,
    12
  ]
};

window.PVScrollStory.designPlan=[
  {
    "id": "why",
    "kind": "original",
    "indices": [
      0
    ]
  },
  {
    "id": "static-yaml",
    "kind": "code",
    "group": "static",
    "title": "Static provisioning: match the PV and PVC",
    "labels": [
      "Prepare PV",
      "Access mode",
      "Capacity",
      "Pod reference"
    ],
    "stages": [
      "static-create",
      "static-mode",
      "static-capacity",
      "static-pod"
    ]
  },
  {
    "id": "roles",
    "kind": "original",
    "indices": [
      1
    ]
  },
  {
    "id": "dynamic-yaml",
    "kind": "code",
    "group": "dynamic",
    "title": "Dynamic provisioning: let StorageClass define how",
    "labels": [
      "Select class",
      "Create PV",
      "Claim reference",
      "Mount volume"
    ],
    "stages": [
      "dynamic-select",
      "dynamic-create",
      "dynamic-claim",
      "dynamic-mount"
    ]
  },
  {
    "id": "provisioning",
    "kind": "original",
    "title": "From request to mounted volume",
    "indices": [
      2,
      3,
      4,
      5,
      6
    ]
  },
  {
    "id": "compare",
    "kind": "table",
    "stage": "compare"
  },
  {
    "id": "persistence",
    "kind": "original",
    "indices": [
      10
    ]
  },
  {
    "id": "inspect",
    "kind": "original",
    "indices": [
      11
    ]
  },
  {
    "id": "quiz",
    "kind": "original",
    "indices": [
      12
    ]
  }
];

window.PVScrollStory.files.static=[
  {
    "id": "pv",
    "name": "pv-definition.yaml",
    "weight": 1,
    "lines": [
      "apiVersion: v1",
      "kind: PersistentVolume",
      "metadata:",
      "  name: pv-vol1",
      "spec:",
      "  accessModes:",
      "    - ReadWriteOnce",
      "  capacity:",
      "    storage: 500Mi",
      "  gcePersistentDisk:",
      "    pdName: pd-disk",
      "    fsType: ext4"
    ],
    "fields": [
      {
        "id": "pv-mode",
        "line": 6,
        "token": "ReadWriteOnce"
      },
      {
        "id": "pv-size",
        "line": 8,
        "token": "500Mi"
      },
      {
        "id": "disk",
        "line": 10,
        "token": "pd-disk"
      },
      {
        "id": "pv-name",
        "line": 3,
        "token": "pv-vol1"
      },
      {
        "id": "fs-type",
        "line": 11,
        "token": "ext4"
      }
    ]
  },
  {
    "id": "pvc",
    "name": "pvc-definition.yaml",
    "weight": 1,
    "lines": [
      "apiVersion: v1",
      "kind: PersistentVolumeClaim",
      "metadata:",
      "  name: myclaim",
      "spec:",
      "  accessModes:",
      "    - ReadWriteOnce",
      "  resources:",
      "    requests:",
      "      storage: 500Mi"
    ],
    "fields": [
      {
        "id": "claim",
        "line": 3,
        "token": "myclaim"
      },
      {
        "id": "claim-mode",
        "line": 6,
        "token": "ReadWriteOnce"
      },
      {
        "id": "claim-size",
        "line": 9,
        "token": "500Mi"
      }
    ]
  },
  {
    "id": "pod",
    "name": "pod-definition.yaml",
    "weight": 1.55,
    "lines": [
      "apiVersion: v1",
      "kind: Pod",
      "metadata:",
      "  name: random-number-generator",
      "spec:",
      "  containers:",
      "    - image: alpine",
      "      name: alpine",
      "      command: [\"/bin/sh\",\"-c\"]",
      "      args: [\"shuf -i 0-100 -n 1 >> /opt/number.out;\"]",
      "      volumeMounts:",
      "        - mountPath: /opt",
      "          name: data-volume",
      "  volumes:",
      "    - name: data-volume",
      "      persistentVolumeClaim:",
      "        claimName: myclaim"
    ],
    "fields": [
      {
        "id": "pod-claim",
        "line": 16,
        "token": "myclaim"
      },
      {
        "id": "mount",
        "line": 11,
        "token": "/opt"
      },
      {
        "id": "static-mount-name",
        "line": 12,
        "token": "data-volume"
      },
      {
        "id": "static-volume-name",
        "line": 14,
        "token": "data-volume"
      }
    ]
  }
];
window.PVScrollStory.staticPhases=[
  {
    "title": "Register an existing disk as a PersistentVolume",
    "files": [
      "pv"
    ],
    "highlight": [
      "pv-name",
      "disk",
      "pv-size",
      "fs-type"
    ],
    "links": [],
    "created": 2,
    "bound": false,
    "mounted": false,
    "caption": "The administrator creates the PV for an existing 500Mi disk."
  },
  {
    "title": "Create a PersistentVolumeClaim",
    "files": [
      "pv",
      "pvc"
    ],
    "highlight": [
      "claim",
      "claim-mode",
      "claim-size"
    ],
    "links": [],
    "created": 3,
    "bound": false,
    "mounted": false,
    "caption": "The claim requests 500Mi and ReadWriteOnce; it is Pending until bound."
  },
  {
    "title": "Match the access mode",
    "files": [
      "pv",
      "pvc"
    ],
    "highlight": [],
    "links": [
      {
        "from": "pv-mode",
        "to": "claim-mode",
        "kind": "match"
      }
    ],
    "created": 3,
    "bound": false,
    "mounted": false,
    "caption": "The volume must support the requested access mode."
  },
  {
    "title": "Match the requested capacity",
    "files": [
      "pv",
      "pvc"
    ],
    "highlight": [],
    "links": [
      {
        "from": "pv-size",
        "to": "claim-size",
        "kind": "match"
      }
    ],
    "created": 3,
    "bound": false,
    "mounted": false,
    "caption": "Available capacity must be at least the requested capacity."
  },
  {
    "title": "Kubernetes binds the PV and PVC",
    "files": [
      "pv",
      "pvc"
    ],
    "highlight": [
      "pv-name",
      "claim"
    ],
    "links": [
      {
        "from": "pv-mode",
        "to": "claim-mode",
        "kind": "match"
      },
      {
        "from": "pv-size",
        "to": "claim-size",
        "kind": "match"
      }
    ],
    "created": 3,
    "bound": true,
    "mounted": false,
    "caption": "With compatible class and other requirements satisfied, both resources become Bound."
  },
  {
    "title": "Create a Pod that references the bound claim",
    "files": [
      "pvc",
      "pod"
    ],
    "highlight": [],
    "links": [
      {
        "from": "claim",
        "to": "pod-claim",
        "kind": "reference"
      }
    ],
    "created": 4,
    "bound": true,
    "mounted": false,
    "caption": "The Pod references myclaim, not the physical disk directly."
  },
  {
    "title": "Mount the volume at /opt",
    "files": [
      "pod"
    ],
    "highlight": [
      "mount"
    ],
    "links": [
      {
        "from": "static-volume-name",
        "to": "static-mount-name",
        "kind": "reference"
      }
    ],
    "created": 4,
    "bound": true,
    "mounted": true,
    "caption": "The container can write to the mounted storage at /opt."
  }
];
window.PVScrollStory.designPlan.find(p=>p.id==='static-yaml').kind='progressive-static';

window.PVScrollStory.staticPhases.push({"title":"Static provisioning: the complete configuration","files":["pv","pvc","pod"],"highlight":["mount"],"links":[{"from":"pv-mode","to":"claim-mode","kind":"match"},{"from":"pv-size","to":"claim-size","kind":"match"},{"from":"claim","to":"pod-claim","kind":"reference"},{"from":"static-volume-name","to":"static-mount-name","kind":"reference"}],"created":4,"bound":true,"mounted":true,"caption":"The PV represents the disk, the PVC claims it, and the Pod mounts the claim at /opt."});

window.PVScrollStory.designPlan.splice(window.PVScrollStory.designPlan.findIndex(p=>p.id==="roles"),0,{id:"storage-providers",kind:"storage-providers"});

window.PVScrollStory.designPlan.find(p=>p.id==="provisioning").kind="provision-focus";
