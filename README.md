# Kubernetes Storage

**Interactive lessons, real experiments, and evidence-based storage decisions.**

**Cloud Computing course report — Politecnico di Torino, Italy.**

This project explores how storage works in Kubernetes and compares Rook/Ceph, Longhorn and MinIO using animated architecture diagrams and measured AWS workloads.

The goal is simple: understand how data moves through each system, then use real measurements to evaluate which storage fits an application's needs.

[Open the published presentation](https://ali-mehrhosseini.github.io/kubernetes-storage-presentation/) · [Open the builder](https://ali-mehrhosseini.github.io/kubernetes-storage-presentation/builder.html) · [Browse the evidence](#experimental-evidence) · [Run locally](#run-locally)

## Learn the architecture

| Topic | What you will learn | Lesson source |
| --- | --- | --- |
| Storage fundamentals | Block, file and object storage | [Storage types](slides/storage/types.html) |
| Kubernetes | PersistentVolumes, PersistentVolumeClaims and StorageClasses | [PV, PVC and StorageClass](slides/kubernetes/pv-pvc-sc.html) |
| Longhorn | Volume engines, replicas, reads, writes and failure handling | [Longhorn introduction](drafts/longhorn-architecture-intro.html) |
| Rook / Ceph | Clients, objects, OSDs, placement groups and CRUSH | [Ceph introduction](drafts/ceph-beginner-deck.html) |

## Compare real workloads

The AWS experiments compare two storage systems at a time under matched workload conditions.

| | Block storage | Object storage |
| --- | --- | --- |
| Systems | Ceph RBD vs. Longhorn | Ceph RGW vs. MinIO |
| Benchmark tool | fio 3.36 | Warp 1.8.2 |
| Questions | Write size, queue depth, mixed I/O, pod placement and worker recovery | Object size, concurrency, latency, mixed requests and resource usage |
| Evidence coverage | 222 selected fio reports | 84 performance trials, plus 10 completed capacity trials |
| Live presentations | [Block storage](https://ali-mehrhosseini.github.io/kubernetes-storage-presentation/drafts/aws-experiments.html) | [Object storage](https://ali-mehrhosseini.github.io/kubernetes-storage-presentation/drafts/object-storage-experiments.html) |
| Presentation source | [Block-storage experiments](drafts/aws-experiments.html) | [Object-storage experiments](drafts/object-storage-experiments.html) |
| Results and methodology | [Browse fio evidence](evidence/aws-block-storage/README.md) | [Browse Warp evidence](evidence/aws-object-storage/README.md) |

Both presentations end with workload-based decisions. A result supports a comparison only under the conditions actually tested; it does not establish a universal winner.

## Experimental evidence

Each evidence collection is organized by research question, with readable CSV measurements, test conditions, methodology and references to original benchmark reports.

- [fio job templates and full report index](data/aws-fio/README.md)
- [Block-storage results and trial evidence](evidence/aws-block-storage/README.md)
- [Object-storage dataset and trial evidence](evidence/aws-object-storage/README.md)

Public evidence contains sanitized measurements. Original private reports and request traces require access to the research archive. Reconstructed job files are not complete original orchestration scripts.

## Run locally

The presentation uses HTML, CSS, JavaScript and Reveal.js. To run the published version locally, clone the repository and serve the files with Python 3.

```bash
git clone https://github.com/Ali-Mehrhosseini/kubernetes-storage-presentation.git
cd kubernetes-storage-presentation
python3 -m http.server 8080
```

Open [the presentation](http://localhost:8080/), [block-storage experiments](http://localhost:8080/drafts/aws-experiments.html), or [object-storage experiments](http://localhost:8080/drafts/object-storage-experiments.html). The [presentation builder](http://localhost:8080/builder.html) lets you organize available lessons.

Use the on-screen controls to navigate between slides and teaching steps. Some shared assets load from a CDN.

## Development

- [Developer guide](docs/DEVELOPMENT.md) — project structure, architecture and navigation.
- [Visual quality and contribution rules](AGENTS.md)
- [Release testing](qa/README.md)

GitHub Pages publishes the `main` branch. The review branch contains work in progress.

## License

- **Code and animation implementation:** [MIT License](LICENSES/MIT.txt).
- **Original educational and research content:** [CC BY-NC-SA 4.0](LICENSES/CC-BY-NC-SA-4.0.md).

See [licensing scope and third-party notices](LICENSE.md) for the distinction between software, teaching content and private evidence.

*Independent educational and research project. Not an official Kubernetes or CNCF website.*
