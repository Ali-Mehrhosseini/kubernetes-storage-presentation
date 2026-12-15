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

### Audience-first, evidence-backed research questions
- Begin every experimental decision section with a direct question addressed to the audience about their own application or workload (for example, 'Does your workload use many small or a few large objects?'). Do not start with an abstract benchmark contest or imply that the audience should change its workload to fit a technology.
- Follow the question with a simple concrete scenario, the actual experimental method (what changed, what stayed fixed, and what was measured), clear evidence from the tests we performed, and a workload-specific storage recommendation.
- Keep the question consistent between the research overview and its corresponding section introduction. Use approachable language first; introduce technical terminology only when needed to understand the method or results.
- Select metrics only when they help answer the question. Distinguish S3 requests/s, disk IOPS, throughput, latency, and host resource counters. Preserve measurement units, conditions, uncertainty and limitations. Do not invent tests, turn teaching illustrations into measurements, or recommend a universal winner.
- This is an owner-approved standing rule for experiment-focused lessons (2026-12-14); it does not require forcing workload questions onto foundational architecture lessons.

### Real-world use case before measured results — owner clarification (2026-12-15)
- Introduce the real-world application and its practical engineering decision in simple, concrete language before presenting benchmark results. Explain what changes and why a developer cares. Use a separate introductory step when placing the use case and evidence on the same slide would crowd the story.
- Then show only the measurements actually gathered for that question, with tested conditions, units, uncertainty and relevant limitations. Distinguish illustration from evidence and do not infer an optimal setting from untested intermediate values. The photo-backup concurrency introduction before the measured 1/8/32 comparison is the reference example.

### Fair workload comparisons — owner clarification (2026-12-15)
- Compare storage backends only within identical measured workload conditions: operation/target mix, object size, configured concurrency, nominal hardware and test protocol. Never rank Ceph at one concurrency against MinIO at another. A within-backend sweep may describe how that backend responds to a changing variable, not establish a cross-condition backend ranking.
- A decision tree must match the complete workload before showing observed results; untested combinations require new tests. Distinguish higher observed mean from statistically established superiority, and descriptive near-equality from equivalence. Retain uncertainty, telemetry coverage and configuration caveats; do not infer actual costs or universal winners.
