# Object storage infrastructure — 2026-12-14
Status: source checked; integrated into preview; owner visual approval pending.
Lane: sequential object-storage topic; no other agent handover overwritten.
Preview branch: review/longhorn-intro-18-slides
Starting head: 3274c93e77846ab18af48cf4133158f601109612
Implementation: 4b0880a3518b209669a0eb6ed8fde331b29e183f
Changed: drafts/object-storage-experiments.html only.
Preview: http://localhost:8082/drafts/object-storage-experiments.html#/0/0

## Decisions
Owner identified the architecture as dull, crowded and difficult to understand. Preserve the existing five-step opening and all slides, tests, and plots. Redesign the common, Ceph and MinIO scenes in the teaching renderer only. Remove the enclosing border and repeated hardware details; show common worker configuration once, retain four visible worker/drive units, separate management from data ingress, and keep the full four-endpoint count. Highlight one illustrative endpoint and animate a representative S3 ingress in backend steps using the existing motion/active-lesson gate; the common scene is static. No new claims about actual endpoint selection, internal placement or measured request timings. Keep hardware/deployment caveat in speaker notes. Reuse existing step controls and reduced-motion behavior; legacy research route untouched. Visual server and disk drawings are standalone schematic glyphs, not logos.

## Checks
Read seven permanent project knowledge files and AGENT_WORKFLOW; inspected source and current preview head before writing. Checked generated markup for all three variants: four workers and disks, service endpoint count, control plane, IOPS label; packet counts 0/2/2. Verified three architecture callers, committed blob 687610b7cd8cb7e2aa4672ca65037b23bf8e0dd0, active-scene CSS animation gate, reduced-motion CSS and legacy selector. Source checks only; no full JS parse or rendered QA was performed. localhost:8082 inaccessible from execution container; connected browser refused access without originating browser context. Verify actual Mac auto-sync, first three steps, text bounds, arrowheads, animation loops, motion pause, dark theme and navigation locally. Owner approval pending; main not touched.

## Reusable lesson
Consolidate identical hardware specifications into a shared line rather than repeating them inside every worker. Use distinct hardware drawings and a single labeled example request path, not an ambiguous bus or animated management path. Do not equate illustrative ingress with backend shard placement. Keep caveats in notes and preserve topology and all evidence.
