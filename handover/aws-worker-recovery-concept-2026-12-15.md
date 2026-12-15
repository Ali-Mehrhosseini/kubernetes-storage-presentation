# AWS worker restart concept — 2026-12-15

- Implementation commit: f50b5bb0bd0aeefdab4795a655c404cc73e26237
- Target: review/longhorn-intro-18-slides; main untouched.
- Changed: drafts/aws-experiments.html (scoped concept markup, recovery state controls, animation CSS, existing reset handler, notes).
- User approved the four-state redesign: healthy, restart Worker 3, recover, healthy again. Worker 1 runs fio, Worker 3 is the restarted storage host. Ceph Worker 4 OSD 3 has zero CRUSH weight and no participating data copy; Longhorn has no test replica there. Keep cluster-health and volume-health endpoints distinct. Preserve result plots, test data, decision tree, deck navigation and slide count.
- Design decision: local four buttons rather than new deck phases; state-specific footer, fixed worker positions, conceptual animated resynchronization indicators with no invented direct replica transfer route. Reduced-motion static indicator. Restart and recovery are illustrative states, not measured durations; storage health does not establish app downtime.
- Validation performed: re-fetched expected source blob before write; compiled inline scripts using JS Function (PASS); generated four SVG states and checked 8 worker cards, 2 excluded-worker cards, exactly 2 unavailable components at restart, 2 restoring components at recovery, final health labels only at healthy states (PASS). Existing phases/results unchanged by scoped replacements. No local browser/rendered glyph, animation, keyboard, touch, theme or navigation verification performed; these remain owner-preview/release QA items.
- Preview: http://localhost:8082/drafts/aws-experiments.html#5/1 (existing local automatic preview service; sync and actual browser display not directly verified).
- No private evidence copied or modified. No main merge authorized.
