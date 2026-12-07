/* Semantic component types; no vendor internal topology is implied. */
window.ArchitectureCatalog={
  "k8s.control-plane": [
    "Kubernetes control plane",
    "kubernetes",
    "layers",
    "kubernetes/control-plane",
    "boundary"
  ],
  "k8s.node": [
    "Worker node",
    "kubernetes",
    "server",
    "kubernetes/node",
    "boundary"
  ],
  "k8s.pod": [
    "Pod",
    "kubernetes",
    "box",
    "kubernetes/pod"
  ],
  "k8s.container": [
    "Container",
    "kubernetes",
    "container"
  ],
  "k8s.csi": [
    "CSI driver",
    "kubernetes",
    "plug"
  ],
  "k8s.pv": [
    "PersistentVolume",
    "kubernetes",
    "hard-drive",
    "kubernetes/pv"
  ],
  "k8s.pvc": [
    "PersistentVolumeClaim",
    "kubernetes",
    "hard-drive",
    "kubernetes/pvc"
  ],
  "k8s.storageclass": [
    "StorageClass",
    "kubernetes",
    "layers",
    "kubernetes/sc"
  ],
  "k8s.api": [
    "Kubernetes API",
    "kubernetes",
    "network",
    "kubernetes/api"
  ],
  "longhorn.manager": [
    "Longhorn Manager",
    "longhorn",
    "cpu"
  ],
  "longhorn.instance-manager": [
    "Instance Manager",
    "longhorn",
    "server",
    null,
    "boundary"
  ],
  "longhorn.engine": [
    "Volume engine",
    "longhorn",
    "cpu"
  ],
  "longhorn.replica": [
    "Replica",
    "longhorn",
    "database"
  ],
  "longhorn.volume": [
    "Volume",
    "longhorn",
    "hard-drive"
  ],
  "longhorn.disk": [
    "Physical disk",
    "longhorn",
    "hard-drive"
  ],
  "longhorn.share-manager": [
    "Share Manager",
    "longhorn",
    "network"
  ],
  "ceph.mon": [
    "MON",
    "ceph",
    "monitor"
  ],
  "ceph.mgr": [
    "MGR",
    "ceph",
    "cpu"
  ],
  "ceph.osd": [
    "OSD",
    "ceph",
    "hard-drive"
  ],
  "ceph.rados": [
    "RADOS",
    "ceph",
    "layers"
  ],
  "ceph.pg": [
    "Placement group",
    "ceph",
    "layers"
  ],
  "ceph.crush": [
    "CRUSH",
    "ceph",
    "network"
  ],
  "ceph.rbd": [
    "RBD",
    "ceph",
    "hard-drive"
  ],
  "ceph.rgw": [
    "RGW",
    "ceph",
    "network"
  ],
  "ceph.cephfs": [
    "CephFS",
    "ceph",
    "folder"
  ],
  "aws.cloud": [
    "AWS Cloud",
    "aws",
    "cloud",
    null,
    "boundary"
  ],
  "aws.region": [
    "Region",
    "aws",
    "globe",
    null,
    "boundary"
  ],
  "aws.az": [
    "Availability Zone",
    "aws",
    "layers",
    null,
    "boundary"
  ],
  "aws.vpc": [
    "VPC",
    "aws",
    "network",
    "aws/vpc",
    "boundary"
  ],
  "aws.subnet": [
    "Subnet",
    "aws",
    "network",
    null,
    "boundary"
  ],
  "aws.ec2": [
    "EC2 instance",
    "aws",
    "server",
    "aws/ec2"
  ],
  "aws.eks": [
    "Amazon EKS",
    "aws",
    "box",
    "aws/eks"
  ],
  "aws.ebs": [
    "Amazon EBS",
    "aws",
    "hard-drive",
    "aws/ebs"
  ],
  "aws.iam": [
    "AWS IAM",
    "aws",
    "key",
    "aws/iam"
  ],
  "aws.elb": [
    "Load balancer",
    "aws",
    "network",
    "aws/elb"
  ],
  "s3.bucket": [
    "S3 bucket",
    "s3",
    "bucket",
    "aws/s3"
  ],
  "s3.object": [
    "Object",
    "s3",
    "file"
  ],
  "s3.key": [
    "Object key",
    "s3",
    "key"
  ],
  "s3.metadata": [
    "Metadata",
    "s3",
    "file"
  ],
  "s3.put": [
    "PUT",
    "s3",
    "arrow-right"
  ],
  "s3.get": [
    "GET",
    "s3",
    "arrow-left"
  ],
  "s3.delete": [
    "DELETE",
    "s3",
    "trash"
  ],
  "minio.server": [
    "MinIO server",
    "minio",
    "server"
  ],
  "minio.drive": [
    "Storage drive",
    "minio",
    "hard-drive"
  ],
  "minio.erasure-set": [
    "Erasure set",
    "minio",
    "layers",
    null,
    "boundary"
  ],
  "minio.bucket": [
    "Bucket",
    "minio",
    "bucket"
  ],
  "minio.s3-api": [
    "S3-compatible API",
    "minio",
    "network"
  ],
  "net.packet": [
    "Packet",
    "network",
    "packet"
  ],
  "net.router": [
    "Router",
    "network",
    "router"
  ],
  "net.switch": [
    "Switch",
    "network",
    "switch"
  ],
  "net.connection": [
    "Connection",
    "network",
    "network"
  ],
  "net.flow": [
    "Data flow",
    "network",
    "arrow-right"
  ],
  "multi.cluster": [
    "Kubernetes cluster",
    "kubernetes",
    "box",
    "kubernetes/control-plane",
    "boundary"
  ],
  "multi.gateway": [
    "Cluster gateway",
    "network",
    "router"
  ]
};
