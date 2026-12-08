# PV, PVC and StorageClass — source coverage and review status

Source: the immediately preceding teaching lesson in this conversation. No external technical claims or lab results added. This is a conceptual simulation, not a measured experiment.

| Source section | Audience stages | Study content and checks |
|---|---|---|
| 1. Why persistent storage? | Container-local data can be lost | Shop application, order-1042.txt, container-local data loss and persistence rationale |
| 2. Definitions | Three resources, three responsibilities | All three definitions, examples (10 GB wording in the analogies), responsibility table |
| 3. Five-stage dynamic provisioning | Create a PVC; Read the StorageClass; Create the storage volume; Create and bind the PV; Mount the volume | 10 GiB, longhorn, CSI, PV binding, Pod /data, dynamic provisioning; original ordered state transitions |
| 4. YAML | StorageClass YAML; PersistentVolumeClaim YAML; Pod YAML | Exact three YAML examples, three replicas, ReadWriteOnce, shop-pvc, shop-data, nginx, /data |
| 5. Pod deletion | Delete and replace the Pod | Both interactive states; PVC/PV/order persist; replacement may use another worker after attach/mount |
| 6. Commands | Inspect the resources | Four original kubectl commands, descriptions, namespace vs cluster scope |
| 7. Quiz | Check your understanding | 20 GiB Ceph scenario, four original options, original correct/incorrect feedback |

Presentation uses the existing Reveal.js 5.1 single-topic fragment runtime, catalog, shared connector and label renderers, stage navigation and study mode. No new dependencies. Audience focus hides the repeated explanation panel in the embedded presentation, retaining study mode. The shared renderer is not modified.

The quiz's feedback is rendered in its diagram, not via the legacy ring-buffer-specific study feedback helper. Original lesson uses both "10 GB" in the definition analogies and "10 GiB" in the provisioning example; retained intentionally.

QA status: draft. The 13 stage render functions were exercised against a stub shared renderer; deletion/replacement and correct/incorrect quiz state assertions passed. Actual browser rendering, font and connector geometry, responsive layouts, theme, fullscreen, focus, touch, embedded navigation, and deployed playback have NOT been verified. Do not merge to main until visual QA is completed.
