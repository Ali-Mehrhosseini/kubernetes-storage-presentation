# Teaching rules

## Story construction
- Act as a technical educator first. One clear audience question per logical stage. Begin with a concrete everyday example, show the architecture, then progressively expose the mechanism.
- Preserve source definitions, motivations, mechanisms, examples, values, trade-offs, commands, results, questions and answer rationale. Inventory source visuals and teaching material before implementing. Distinguish reconstructed content from verbatim source content.
- A short student-facing takeaway explains what changed and why; avoid isolated keywords or presenter-script dumps. Preserve complete study explanations and speaker notes in the appropriate existing explanation mode.
- Prefer a student interaction or comprehension check when it clarifies the concept, not as decoration. Use proper live math instead of code-like notation where mathematics is the learning goal.

## Current Ceph example
- Online shop order #1042 → MySQL → ext4 → Linux block device /dev/rbd0 → kernel RBD driver. MySQL/database and Linux buffering are simplified; a SQL operation does not guarantee a single 4 KiB write.
- Illustrative 10 GiB image, simple 4 MiB objects, 4 KiB write at disk offset 6 MiB: floor(6/4)=1 and 6−(1×4)=2 MiB within object 1. Object labels and example pool names are simplified; actual RBD object names are image-specific. The first 12 MiB illustration is not the whole volume.
- Explain object-to-PG and current map/CRUSH placement separately from data transfer. The Monitor provides cluster maps/authentication; the kernel client resolves the acting primary locally and communicates directly with OSDs. Maps are refreshed as needed, not fetched per write.
- Six green OSD candidates mean available according to the illustrative map, not all replicas of the object or proof of cluster health. Example osd.0 is a predetermined teaching target, not a verified live CRUSH result.
- Direct-write scene illustrates the primary local write only. Do not imply client ACK at that point. A full replicated write must distinguish primary, replicas, durable completion and acknowledgement; parallelism/order in teaching animation may be simplified and should be labeled.
- Read-response scene assumes a cache miss; original bytes remain stored. Do not imply a database query always reads the physical disk.

## Fidelity and scope
Use official project documentation matched to the implementation version when technical claims need verification. Keep illustrative values separate from real lab measurements. Do not modify the separate private Kubernetes storage knowledge repository. Never remove approved teaching content without permission; hide redundant scenes non-destructively using profiles where supported.

### Student-facing experiment names
Use plain descriptions of test conditions throughout presentations and explanations. Keep internal experiment codes in source references and link destinations only. Motion should connect measurements to what changed in the experiment. Avoid decorative vortex transitions.
