# Knowledge-transfer redesign — PV, PVC, StorageClass

## Design decision (v1.9.3)
Starting point: learner understands basic PV/PVC and has identified that the screenshot depicts static provisioning. Learning objective: trace matching fields and the Pod's claim reference, then understand how the StorageClass automates PV creation, and what remains after a Pod is removed.

Compared: (1) isolated full code files — readable individually but obscures relationships; (2) nineteen near-duplicate scroll scenes — visually repetitive and requires scrolling to compare field associations; (3) stable connected YAML panels with direct phase selectors, focused mechanism animation, and static comparison. Selected (3), with native compact natural Scroll View as the initial view and native Slide View as manual override. One section per learning objective; local phase controls do not move the page. No unsupported animation of declarative references. The initial reference example remains historical, not runnable current GCE YAML.

Nine sections: why persistence, static YAML (four relationships), roles, dynamic YAML (four relationships), original provisioning mechanism (five stages), comparison, deletion simulation, commands, quiz. Original 19-stage source sequence remains intact; designPlan is a derived view. All original YAML lines and anchors retained. Existing original audience/study workspace and builder remain unchanged; this is a topic pilot, not a unified profile-aware course renderer.

## Verification
Source checks: exact token presence, link IDs, phase identifiers, original stage coverage and plan ordering passed. No new dependencies. Native Reveal.js 5.1.0 remains pinned. Browser is installed in execution environment but GitHub/CDN hostname resolution fails; full repo plus pinned browser assets cannot be obtained there. Visual rendering, scrolling, focus, touch, theme, geometry, animation lifecycle, slide/scroll state retention and deployment remain unverified. Keep in review, do not merge. No claim of measured learning effectiveness.
