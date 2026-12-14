# Grouped bars for discrete object-storage conditions — 2026-12-14
Owner chose grouped bar charts over connecting sparse measured conditions. Use discrete comparisons for object size, concurrency, latency and mixed workloads, without implying intermediate measurements. Each pair is a tested condition; bars are three-run means, whiskers and ± labels are sample standard deviations. Retain the existing Show 3 runs toggle and resource plots. No synthetic measurements.
Preview: review/longhorn-intro-18-slides
Starting head: e554c574f03c0851dff59baedf7bbfd8875df90f
Implementation: 0c87ab4d6fc4e03523152632195d29885e11f421
Changed: drafts/object-storage-experiments.html only. Existing grouped bar renderer reselected for every default teaching result; existing line renderer retained unused, legacy research view unchanged. No architecture edits or integration of separate meaningful PUT animation.
Checks: read seven project files, checked current head and file SHA, verified STAT_DATA byte-for-byte unchanged, recomputed all 50 mean/SD summaries across 10 evidence sets from three trials each, parsed one inline script, reread saved blob and verified grouped renderer and raw-run toggle. Source-only checks; browser rendering, label bounds, navigation and toggle behavior not verified locally. Main untouched.
Local preview: http://localhost:8082/drafts/object-storage-experiments.html
Lesson: sparse tested configurations are not continuous data. Use paired bars with clear uncertainty labels and optional raw repetitions; richer time series or distributions require request-level evidence, not interpolation.
